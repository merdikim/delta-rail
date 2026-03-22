import { resolveRecipient } from '../resolver/index.js';
import { getBalancesForAsset } from '../balance/index.js';
import { planBridgeFundingToCelo } from '../funding/index.js';
import { executeUsdcBridgeToCelo } from '../bridge/execute.js';
import { sendUsdcOnCelo } from '../executor/index.js';
import { loadSessionAccount } from '../session/index.js';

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
    throw new Error(`Could not resolve recipient: ${params.recipientInput}`);
  }

  const celoBalances = await getBalancesForAsset(session.address, 'USDC');
  const availableOnCelo = celoBalances.tokens
    .filter((item) => !item.error && item.chain === 'Celo')
    .reduce((sum, item) => sum + Number(item.formatted || 0), 0);

  let bridgeResult: any = undefined;
  let finalAvailable = availableOnCelo;
  let sendAmount = params.amount;

  if (availableOnCelo < desiredAmount) {
    const estimatedFeeBuffer = Math.max(0.02, desiredAmount * 0.01);
    const targetBridgeArrival = desiredAmount + estimatedFeeBuffer;
    const fundingPlan = await planBridgeFundingToCelo(session.address, 'USDC', targetBridgeArrival);
    const fallbackPlan = await planBridgeFundingToCelo(session.address, 'USDC', desiredAmount);
    const sourceStep = fundingPlan.steps[0] || fallbackPlan.steps[0];
    if (!sourceStep) {
      throw new Error('No fundable bridge source found.');
    }

    bridgeResult = await executeUsdcBridgeToCelo({
      fromChainId:
        sourceStep.chain === 'Base'
          ? 8453
          : sourceStep.chain === 'OP Mainnet'
            ? 10
            : sourceStep.chain === 'Arbitrum One'
              ? 42161
              : sourceStep.chain === 'Polygon'
                ? 137
                : sourceStep.chain === 'Ethereum'
                  ? 1
                  : 8453,
      amount: sourceStep.amountToBridge,
    });

    const refreshedCeloBalances = await getBalancesForAsset(session.address, 'USDC');
    finalAvailable = refreshedCeloBalances.tokens
      .filter((item) => !item.error && item.chain === 'Celo')
      .reduce((sum, item) => sum + Number(item.formatted || 0), 0);

    if (finalAvailable < desiredAmount) {
      return {
        status: 'bridged_but_insufficient_for_final_send',
        recipient: recipient.address,
        requestedAmount: params.amount,
        availableAfterBridge: String(finalAvailable),
        bridge: summarizeBridgeResult(bridgeResult),
      };
    }

    sendAmount = String(Math.min(desiredAmount, finalAvailable));
  }

  const executionReceipt = await sendUsdcOnCelo({
    recipient: recipient.address as `0x${string}`,
    amount: sendAmount,
  });

  if (bridgeResult && executionReceipt.report) {
    executionReceipt.report.bridgingFees = computeBridgeFees(bridgeResult);
    executionReceipt.report.bridgingFeeAsset = 'USDC';
  }

  return {
    status: 'completed',
    recipient: recipient.address,
    requestedAmount: params.amount,
    actualAmountSent: sendAmount,
    bridge: bridgeResult ? summarizeBridgeResult(bridgeResult) : undefined,
    executionReceipt,
  };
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
