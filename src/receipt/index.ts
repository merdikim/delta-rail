import type { ExecutionReceipt, ExecutionPreview, StructuredIntent } from '../types.js';

export function createMockReceipt(intent: StructuredIntent, preview: ExecutionPreview): ExecutionReceipt {
  return {
    txHash: '0xmock',
    chain: preview.chain,
    finalParams: {
      action: intent.action,
      asset: intent.asset,
      amount: intent.amount,
      recipient: intent.recipient,
    },
    checksPassed: preview.policy.matchedRules,
    timestamp: new Date().toISOString(),
  };
}
