import type { PolicyDecision, PolicyRuleSet, StructuredIntent } from '../types.js';

export function evaluatePolicy(intent: StructuredIntent, rules: PolicyRuleSet): PolicyDecision {
  const reasons: string[] = [];
  const matchedRules: string[] = [];

  if (!intent.amount || !intent.asset) {
    reasons.push('Intent is incomplete.');
    return { allowed: false, approvalRequired: true, reasons, matchedRules };
  }

  const amount = Number(intent.amount);

  if (rules.allowedAssets && !rules.allowedAssets.includes(intent.asset)) {
    reasons.push(`Asset ${intent.asset} is not allowed.`);
    matchedRules.push('allowedAssets');
  }

  if (rules.maxAmount !== undefined && amount > rules.maxAmount) {
    reasons.push(`Amount ${amount} exceeds max amount ${rules.maxAmount}.`);
    matchedRules.push('maxAmount');
  }

  if (rules.allowedChains && intent.chain && !rules.allowedChains.includes(intent.chain)) {
    reasons.push(`Chain ${intent.chain} is not allowed.`);
    matchedRules.push('allowedChains');
  }

  if (rules.recipientDenylist && intent.recipient && rules.recipientDenylist.includes(intent.recipient)) {
    reasons.push(`Recipient ${intent.recipient} is denied.`);
    matchedRules.push('recipientDenylist');
  }

  if (rules.recipientAllowlist && intent.recipient && !rules.recipientAllowlist.includes(intent.recipient)) {
    reasons.push(`Recipient ${intent.recipient} is not in allowlist.`);
    matchedRules.push('recipientAllowlist');
  }

  const approvalRequired = rules.approvalThreshold !== undefined && amount > rules.approvalThreshold;
  if (approvalRequired) {
    matchedRules.push('approvalThreshold');
    reasons.push(`Amount ${amount} exceeds approval threshold ${rules.approvalThreshold}.`);
  }

  return {
    allowed: reasons.filter(r => !r.includes('approval threshold')).length === 0,
    approvalRequired,
    reasons,
    matchedRules,
  };
}
