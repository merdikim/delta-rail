import type { StructuredIntent } from '../types.js';

function normalizeTransferText(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\bto(?=[a-z0-9_.-]+\.eth\b)/gi, 'to ')
    .replace(/\bto(?=0x[a-f0-9]{40}\b)/gi, 'to ');
}

function parseBalanceIntent(rawText: string): StructuredIntent | null {
  const text = rawText.trim().replace(/\s+/g, ' ');
  const lower = text.toLowerCase();

  const directMatch = lower.match(/how much\s+([a-z0-9]+)\s+do i have/i);
  const balanceMatch = lower.match(/(?:check|show|get)\s+(?:my\s+)?([a-z0-9]+)\s+balance/i);

  const asset = directMatch?.[1] ?? balanceMatch?.[1];
  if (!asset) return null;

  const normalizedAsset = asset.toUpperCase();
  const scope = normalizedAsset === 'ETH' || normalizedAsset === 'CELO' ? 'native' : 'token';

  return {
    action: 'check_balance',
    asset: normalizedAsset,
    chain: normalizedAsset === 'CUSD' ? 'celo' : undefined,
    scope,
    confidence: 0.9,
    rawText,
  };
}

export function parseIntent(rawText: string): StructuredIntent {
  const balanceIntent = parseBalanceIntent(rawText);
  if (balanceIntent) return balanceIntent;

  const normalizedText = normalizeTransferText(rawText);
  const match = normalizedText.match(/send\s+(\d+(?:\.\d+)?)\s+([A-Za-z0-9]+)\s+to\s+(.+)/i);

  if (!match) {
    return {
      action: 'unknown',
      confidence: 0.2,
      rawText,
    };
  }

  const usedRecovery = normalizedText !== rawText.trim();

  return {
    action: 'transfer',
    amount: match[1],
    asset: match[2].toUpperCase(),
    recipient: match[3].trim(),
    chain: 'celo',
    confidence: usedRecovery ? 0.76 : 0.82,
    rawText,
  };
}
