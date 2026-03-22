import { resolveRecipient } from '../resolver/index.js';
import { getBalancesForAsset } from '../balance/index.js';
import { planBridgeFundingToCelo } from '../funding/index.js';
import { executeUsdcBridgeToCelo } from '../bridge/execute.js';
import { sendUsdcOnCelo } from '../executor/index.js';
import { loadSessionAccount } from '../session/index.js';

const BRIDGE_SAFETY_BUFFER = 0.02;
const SEND_HEADROOM = 0.2;
const MAX_BRIDGE_ATTEMPTS = 3;

export async function sendUsdcIntentWithAutoBridge(params: {
  recipientInput: string;
  amount: string;
}) {
  const session = loadSessionAccount();
  const desiredAmount = Number(params.amount);
  const recipient = params.recipientInput.endsWith('.eth')
    ? await resolveRecipient(params.recipientInput)
    : { address: params.recipientInput as `0x${string}` };

  if (!recipient.address) {
    return {
      status: 'failed',
      stage: 'recipient_resolution',
      reason: `Could not resolve recipient: ${params.recipientInput}`,
    };
  }

  const currentCeloBalance = await getCeloUsdcBalance(session.address);
  const requiredCeloBalance = Number((desiredAmount + SEND_HEADROOM).toFixed(6));

  if (currentCeloBalance >= requiredCeloBalance) {
    const executionReceipt = await sendUsdcOnCelo({
      recipient: recipient.address as `0x${string}`,
      amount: params.amount,
    });

    return {
      status: 'completed',
      route: 'direct_celo',
      recipient: recipient.address,
      requestedAmount: params.amount,
      actualAmountSent: params.amount,
      currentCeloBalance: String(currentCeloBalance),
      requiredCeloBalance: String(requiredCeloBalance),
      bridge: undefined,
      executionReceipt,
    };
  }

  const bridgeSummaries: any[] = [];
  let refreshedCeloBalance = currentCeloBalance;

  for (let attempt = 1; attempt <= MAX_BRIDGE_ATTEMPTS; attempt++) {
    const currentRequired = Number((desiredAmount + SEND_HEADROOM).toFixed(6));
    const shortfall = Number((currentRequired - refreshedCeloBalance).toFixed(6));

    if (shortfall <= 0) break;

    const bridgeTarget = Number((shortfall + BRIDGE_SAFETY_BUFFER).toFixed(6));
    const freshCapacity = await getUsdcSendCapacity(session.address);
    const bestFreshSource = freshCapacity.byChain
      .filter((item) => item.chain !== 'Celo' && item.amount > 0)
      .sort((a, b) => sourcePriority(b.chain, b.amount, bridgeTarget) - sourcePriority(a.chain, a.amount, bridgeTarget))[0];

    if (!bestFreshSource) {
      return {
        status: 'failed',
        stage: 'bridge_planning',
        reason: 'No additional fundable bridge source found.',
        currentCeloBalance: String(refreshedCeloBalance),
        requiredCeloBalance: String(currentRequired),
        bridgeAttempts: bridgeSummaries,
      };
    }

    const initialPlan = await planBridgeFundingToCelo(session.address, 'USDC', bridgeTarget);
    const planStepForFreshSource = initialPlan.steps.find((step) => step.chain === bestFreshSource.chain) || initialPlan.steps[0];
    if (!planStepForFreshSource) {
      return {
        status: 'failed',
        stage: 'bridge_planning',
        reason: 'Planner returned no executable bridge step.',
        currentCeloBalance: String(refreshedCeloBalance),
        requiredCeloBalance: String(currentRequired),
        bridgeAttempts: bridgeSummaries,
      };
    }

    const quotedArrival = Number(initialPlan.quotedToAmount || 0);
    const quotedInput = Number(planStepForFreshSource.amountToBridge || Math.min(bestFreshSource.amount, bridgeTarget));
    const efficiency = quotedArrival > 0 && quotedInput > 0 ? quotedArrival / quotedInput : 0.95;
    const requiredSourceAmount = Math.min(
      bestFreshSource.amount,
      Number((bridgeTarget / Math.max(efficiency, 0.000001)).toFixed(6))
    );

    const bridgeResult = await executeUsdcBridgeToCelo({
      fromChainId: chainIdForName(bestFreshSource.chain),
      amount: String(requiredSourceAmount),
    });

    bridgeSummaries.push(summarizeBridgeResult(bridgeResult));
    refreshedCeloBalance = await getCeloUsdcBalance(session.address);
  }

  const refreshedRequiredCeloBalance = Number((desiredAmount + SEND_HEADROOM).toFixed(6));

  if (refreshedCeloBalance < refreshedRequiredCeloBalance) {
    return {
      status: 'failed',
      stage: 'post_bridge_balance_check',
      reason: 'Bridging completed, but Celo balance is still below the amount needed to send the full requested amount and keep headroom.',
      recipient: recipient.address,
      requestedAmount: params.amount,
      currentCeloBalance: String(refreshedCeloBalance),
      requiredCeloBalance: String(refreshedRequiredCeloBalance),
      shortfall: String(Number((refreshedRequiredCeloBalance - refreshedCeloBalance).toFixed(6))),
      bridgeAttempts: bridgeSummaries,
    };
  }

  const executionReceipt = await sendUsdcOnCelo({
    recipient: recipient.address as `0x${string}`,
    amount: params.amount,
  });

  if (executionReceipt.report) {
    const totalBridgeFees = bridgeSummaries
      .map((item) => Number(item.bridgeFees || 0))
      .reduce((sum, value) => sum + value, 0);
    executionReceipt.report.bridgingFees = totalBridgeFees ? String(Number(totalBridgeFees.toFixed(6))) : undefined;
    executionReceipt.report.bridgingFeeAsset = totalBridgeFees ? 'USDC' : undefined;
  }

  return {
    status: 'completed',
    route: bridgeSummaries.length ? 'bridge_then_celo' : 'direct_celo',
    recipient: recipient.address,
    requestedAmount: params.amount,
    actualAmountSent: params.amount,
    currentCeloBalance: String(refreshedCeloBalance),
    requiredCeloBalance: String(refreshedRequiredCeloBalance),
    bridgeAttempts: bridgeSummaries,
    executionReceipt,
  };
}

export async function getUsdcSendCapacity(address: `0x${string}`) {
  const balances = await getBalancesForAsset(address, 'USDC');
  const byChain = balances.tokens
    .filter((item) => !item.error)
    .map((item) => ({ chain: item.chain, amount: Number(item.formatted || 0) }));
  const celo = byChain.find((item) => item.chain === 'Celo')?.amount || 0;
  const total = byChain.reduce((sum, item) => sum + item.amount, 0);

  return {
    directSendableOnCelo: Number(Math.max(0, celo - SEND_HEADROOM).toFixed(6)),
    totalTrackedUsdc: Number(total.toFixed(6)),
    sendHeadroom: SEND_HEADROOM,
    bridgeSafetyBuffer: BRIDGE_SAFETY_BUFFER,
    byChain,
  };
}

async function getCeloUsdcBalance(address: `0x${string}`) {
  const balances = await getBalancesForAsset(address, 'USDC');
  return balances.tokens
    .filter((item) => !item.error && item.chain === 'Celo')
    .reduce((sum, item) => sum + Number(item.formatted || 0), 0);
}

function sourcePriority(chain: string, amount: number, needed: number) {
  const base = chain === 'Base' ? 100 : chain === 'OP Mainnet' ? 90 : chain === 'Arbitrum One' ? 85 : chain === 'Polygon' ? 80 : chain === 'Ethereum' ? 70 : 60;
  const sufficiency = amount >= needed ? 20 : (amount / Math.max(needed, 0.000001)) * 10;
  return base + sufficiency;
}

function chainIdForName(chain: string) {
  if (chain === 'Base') return 8453;
  if (chain === 'OP Mainnet') return 10;
  if (chain === 'Arbitrum One') return 42161;
  if (chain === 'Polygon') return 137;
  if (chain === 'Ethereum') return 1;
  return 8453;
}

function summarizeBridgeResult(result: any) {
  const feeCosts = result?.steps?.flatMap((step: any) => step.estimate?.feeCosts || []) || [];
  const totalBridgeFees = feeCosts.reduce((sum: number, fee: any) => sum + Number(fee.amount || 0), 0);

  return {
    fromChainId: result?.fromChainId,
    toChainId: result?.toChainId,
    fromAmount: result?.fromAmount ? String(Number(result.fromAmount) / 1_000_000) : undefined,
    toAmount: result?.toAmount ? String(Number(result.toAmount) / 1_000_000) : undefined,
    toAmountMin: result?.toAmountMin ? String(Number(result.toAmountMin) / 1_000_000) : undefined,
    fromToken: result?.fromToken?.symbol,
    toToken: result?.toToken?.symbol,
    gasCostUSD: result?.gasCostUSD,
    bridgeFees: totalBridgeFees ? String(totalBridgeFees / 1_000_000) : undefined,
    txHashSource: result?.steps?.[0]?.execution?.process?.find((p: any) => p.type === 'CROSS_CHAIN')?.txHash,
    txHashDestination: result?.steps?.[0]?.execution?.process?.find((p: any) => p.type === 'RECEIVING_CHAIN')?.txHash,
  };
}
