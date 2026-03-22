import { resolveRecipient } from '../resolver/index.js';
import { getBalancesForAsset } from '../balance/index.js';
import { planBridgeFundingToCelo } from '../funding/index.js';
import { executeUsdcBridgeToCelo } from '../bridge/execute.js';
import { estimateUsdcTransferGasOnCelo, sendUsdcOnCelo } from '../executor/index.js';
import { loadSessionAccount } from '../session/index.js';

const BRIDGE_SAFETY_BUFFER = 0.02;
const DEFAULT_GAS_RESERVE = 0.01;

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
  const gasEstimate = await safeEstimateGas(recipient.address as `0x${string}`, params.amount, currentCeloBalance);
  const requiredCeloBalance = Number((desiredAmount + gasEstimate.gasFeeWithMargin).toFixed(6));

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

  const shortfall = Number((requiredCeloBalance - currentCeloBalance).toFixed(6));
  const bridgeTarget = Number((shortfall + BRIDGE_SAFETY_BUFFER).toFixed(6));
  const freshCapacity = await getUsdcSendCapacity(session.address, gasEstimate.gasFeeWithMargin);
  const bestFreshSource = freshCapacity.byChain
    .filter((item) => item.chain !== 'Celo' && item.amount > 0)
    .sort((a, b) => sourcePriority(b.chain, b.amount, bridgeTarget) - sourcePriority(a.chain, a.amount, bridgeTarget))[0];

  if (!bestFreshSource) {
    return {
      status: 'failed',
      stage: 'bridge_planning',
      reason: 'No fundable bridge source found.',
      requiredCeloBalance: String(requiredCeloBalance),
      currentCeloBalance: String(currentCeloBalance),
      shortfall: String(shortfall),
    };
  }

  const initialPlan = await planBridgeFundingToCelo(session.address, 'USDC', bridgeTarget);
  const planStepForFreshSource = initialPlan.steps.find((step) => step.chain === bestFreshSource.chain);
  const quotedArrival = Number(initialPlan.quotedToAmount || 0);
  const quotedInput = Number(planStepForFreshSource?.amountToBridge || Math.min(bestFreshSource.amount, bridgeTarget));
  const efficiency = quotedArrival > 0 && quotedInput > 0 ? quotedArrival / quotedInput : 0.95;
  const requiredSourceAmount = Math.min(
    bestFreshSource.amount,
    Number((bridgeTarget / Math.max(efficiency, 0.000001)).toFixed(6))
  );

  const bridgeResult = await executeUsdcBridgeToCelo({
    fromChainId: chainIdForName(bestFreshSource.chain),
    amount: String(requiredSourceAmount),
  });

  const refreshedCeloBalance = await getCeloUsdcBalance(session.address);
  const refreshedGasEstimate = await safeEstimateGas(recipient.address as `0x${string}`, params.amount, refreshedCeloBalance);
  const refreshedRequiredCeloBalance = Number((desiredAmount + refreshedGasEstimate.gasFeeWithMargin).toFixed(6));

  if (refreshedCeloBalance < refreshedRequiredCeloBalance) {
    return {
      status: 'failed',
      stage: 'post_bridge_balance_check',
      reason: 'Bridge completed, but Celo balance is still below the amount needed to send the full requested amount and pay gas.',
      recipient: recipient.address,
      requestedAmount: params.amount,
      currentCeloBalance: String(refreshedCeloBalance),
      requiredCeloBalance: String(refreshedRequiredCeloBalance),
      shortfall: String(Number((refreshedRequiredCeloBalance - refreshedCeloBalance).toFixed(6))),
      bridge: summarizeBridgeResult(bridgeResult),
    };
  }

  const executionReceipt = await sendUsdcOnCelo({
    recipient: recipient.address as `0x${string}`,
    amount: params.amount,
  });

  if (executionReceipt.report) {
    executionReceipt.report.bridgingFees = computeBridgeFees(bridgeResult);
    executionReceipt.report.bridgingFeeAsset = 'USDC';
  }

  return {
    status: 'completed',
    route: 'bridge_then_celo',
    recipient: recipient.address,
    requestedAmount: params.amount,
    actualAmountSent: params.amount,
    currentCeloBalance: String(refreshedCeloBalance),
    requiredCeloBalance: String(refreshedRequiredCeloBalance),
    bridge: summarizeBridgeResult(bridgeResult),
    executionReceipt,
  };
}

export async function getUsdcSendCapacity(address: `0x${string}`, gasReserveOverride?: number) {
  const balances = await getBalancesForAsset(address, 'USDC');
  const byChain = balances.tokens
    .filter((item) => !item.error)
    .map((item) => ({ chain: item.chain, amount: Number(item.formatted || 0) }));
  const celo = byChain.find((item) => item.chain === 'Celo')?.amount || 0;
  const total = byChain.reduce((sum, item) => sum + item.amount, 0);
  const gasReserveOnCelo = gasReserveOverride ?? DEFAULT_GAS_RESERVE;

  return {
    directSendableOnCelo: Number(Math.max(0, celo - gasReserveOnCelo).toFixed(6)),
    totalTrackedUsdc: Number(total.toFixed(6)),
    gasReserveOnCelo,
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

async function safeEstimateGas(recipient: `0x${string}`, amount: string, currentCeloBalance: number) {
  try {
    return await estimateUsdcTransferGasOnCelo({ recipient, amount });
  } catch {
    return {
      gas: undefined,
      gasPrice: undefined,
      gasFeeTotal: DEFAULT_GAS_RESERVE,
      gasFeeWithMargin: DEFAULT_GAS_RESERVE,
      feeAsset: 'USDC',
      basedOnCurrentBalance: currentCeloBalance,
    };
  }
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

function computeBridgeFees(result: any): string | undefined {
  const feeCosts = result?.steps?.flatMap((step: any) => step.estimate?.feeCosts || []) || [];
  const total = feeCosts.reduce((sum: number, fee: any) => sum + Number(fee.amount || 0), 0);
  return total ? String(total / 1_000_000) : undefined;
}

function summarizeBridgeResult(result: any) {
  return {
    fromChainId: result?.fromChainId,
    toChainId: result?.toChainId,
    fromAmount: result?.fromAmount ? String(Number(result.fromAmount) / 1_000_000) : undefined,
    toAmount: result?.toAmount ? String(Number(result.toAmount) / 1_000_000) : undefined,
    toAmountMin: result?.toAmountMin ? String(Number(result.toAmountMin) / 1_000_000) : undefined,
    fromToken: result?.fromToken?.symbol,
    toToken: result?.toToken?.symbol,
    gasCostUSD: result?.gasCostUSD,
    txHashSource: result?.steps?.[0]?.execution?.process?.find((p: any) => p.type === 'CROSS_CHAIN')?.txHash,
    txHashDestination: result?.steps?.[0]?.execution?.process?.find((p: any) => p.type === 'RECEIVING_CHAIN')?.txHash,
  };
}
