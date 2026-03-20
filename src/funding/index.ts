import type { BridgeFundingPlan, BridgeFundingStep } from '../types.js';
import { getBalancesForAsset } from '../balance/index.js';
import { getBridgeQuote } from '../bridge/index.js';

const routePreference: Record<string, number> = {
  'Celo': 100,
  'Base': 92,
  'OP Mainnet': 88,
  'Arbitrum One': 86,
  'Polygon': 82,
  'Ethereum': 70,
};

function toFixedAmount(value: number): string {
  return Number(value.toFixed(6)).toString();
}

function scoreRoute(chain: string, available: number, needed: number): { score: number; reason: string } {
  const preference = routePreference[chain] ?? 60;
  const sufficiencyBoost = available >= needed ? 20 : Math.max(0, (available / Math.max(needed, 0.000001)) * 10);
  const score = Number((preference + sufficiencyBoost).toFixed(2));

  if (available >= needed) {
    return {
      score,
      reason: `${chain} is preferred and can fully cover the required bridge amount in one step.`,
    };
  }

  return {
    score,
    reason: `${chain} has partial liquidity and is ranked as a useful fallback source.`,
  };
}

export async function planBridgeFundingToCelo(inputAddress: string, asset: string, desiredAmount: number): Promise<BridgeFundingPlan> {
  const normalizedAsset = asset.toUpperCase();
  const { tokens } = await getBalancesForAsset(inputAddress, normalizedAsset);

  const clean = tokens
    .filter((item) => !item.error)
    .map((item) => ({
      chain: item.chain,
      token: item.token,
      amount: Number(item.formatted || 0),
    }));

  const celoEntry = clean.find((item) => item.chain.toLowerCase() === 'celo');
  const availableOnDestination = celoEntry?.amount ?? 0;
  const deficit = Math.max(0, desiredAmount - availableOnDestination);
  const otherChains = clean.filter((item) => item.chain.toLowerCase() !== 'celo' && item.amount > 0);

  const rankedChains = otherChains
    .map((item) => {
      const route = scoreRoute(item.chain, item.amount, deficit);
      return { ...item, routeScore: route.score, reason: route.reason };
    })
    .sort((a, b) => b.routeScore - a.routeScore || b.amount - a.amount);

  let remaining = deficit;
  const steps: BridgeFundingStep[] = [];

  for (const entry of rankedChains) {
    if (remaining <= 0) break;
    const amountToBridge = Math.min(entry.amount, remaining);
    steps.push({
      chain: entry.chain,
      token: entry.token,
      available: toFixedAmount(entry.amount),
      amountToBridge: toFixedAmount(amountToBridge),
      routeScore: entry.routeScore,
      reason: entry.reason,
    });
    remaining -= amountToBridge;
  }

  const totalAvailableAcrossTrackedChains = clean.reduce((sum, item) => sum + item.amount, 0);
  const recommended = rankedChains[0];
  const quote = recommended
    ? await getBridgeQuote({
        fromChain: recommended.chain,
        toChain: 'Celo',
        amount: toFixedAmount(Math.min(recommended.amount, deficit)),
        fromAddress: inputAddress,
        asset: 'USDC',
      })
    : undefined;

  return {
    asset: normalizedAsset,
    destinationChain: 'Celo',
    desiredAmount: toFixedAmount(desiredAmount),
    availableOnDestination: toFixedAmount(availableOnDestination),
    deficit: toFixedAmount(deficit),
    sufficientOnDestination: availableOnDestination >= desiredAmount,
    totalAvailableAcrossTrackedChains: toFixedAmount(totalAvailableAcrossTrackedChains),
    canFullyFund: totalAvailableAcrossTrackedChains >= desiredAmount,
    recommendedSourceChain: recommended?.chain,
    recommendedRouteReason: quote?.error ? `${recommended?.reason} Live quote unavailable: ${quote.error}` : recommended?.reason,
    quoteProvider: quote?.provider,
    quoteTool: quote?.tool,
    quotedToAmount: quote?.toAmountMin || quote?.toAmount,
    steps,
  };
}
