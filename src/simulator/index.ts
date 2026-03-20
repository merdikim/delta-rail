import type { ExecutionPreview, StructuredIntent } from '../types.js';
import { evaluatePolicy } from '../policy/index.js';
import { resolveRecipient } from '../resolver/index.js';

export async function buildPreview(intent: StructuredIntent): Promise<ExecutionPreview> {
  const policy = evaluatePolicy(intent, {
    allowedAssets: ['USDC', 'CELO'],
    maxAmount: 1000,
    allowedChains: ['celo'],
    approvalThreshold: 100,
  });

  const warnings: string[] = [];
  const resolved = intent.recipient ? await resolveRecipient(intent.recipient) : undefined;

  if (intent.confidence < 0.7) warnings.push('Low parser confidence.');
  if (resolved?.warnings.length) warnings.push(...resolved.warnings);

  return {
    normalizedRecipient: resolved?.normalized ?? intent.recipient,
    resolvedAddress: resolved?.address,
    normalizedAsset: intent.asset,
    normalizedAmount: intent.amount,
    chain: intent.chain,
    warnings,
    policy,
  };
}
