export type ActionType = 'transfer' | 'swap_and_send' | 'check_balance' | 'unknown';

export interface IntentRequest {
  rawText: string;
  sessionId?: string;
  timestamp: string;
}

export interface StructuredIntent {
  action: ActionType;
  asset?: string;
  amount?: string;
  recipient?: string;
  chain?: string;
  scope?: 'native' | 'token' | 'all';
  confidence: number;
  rawText: string;
}

export interface PolicyRuleSet {
  allowedAssets?: string[];
  maxAmount?: number;
  allowedChains?: string[];
  recipientAllowlist?: string[];
  recipientDenylist?: string[];
  approvalThreshold?: number;
}

export interface PolicyDecision {
  allowed: boolean;
  approvalRequired: boolean;
  reasons: string[];
  matchedRules: string[];
}

export interface ExecutionPreview {
  normalizedRecipient?: string;
  resolvedAddress?: string;
  normalizedAsset?: string;
  normalizedAmount?: string;
  chain?: string;
  warnings: string[];
  policy: PolicyDecision;
}

export interface ExecutionReceipt {
  txHash?: string;
  chain?: string;
  finalParams: Record<string, string | number | boolean | undefined>;
  checksPassed: string[];
  timestamp: string;
  report?: {
    amountSent?: string;
    asset?: string;
    gasFeeTotal?: string;
    gasFeeAsset?: string;
    bridgingFees?: string;
    bridgingFeeAsset?: string;
  };
}

export interface NativeBalanceSnapshot {
  chain: string;
  symbol: string;
  address: string;
  wei?: string;
  formatted?: string;
  error?: string;
}

export interface BridgeFundingStep {
  chain: string;
  token: string;
  available: string;
  amountToBridge: string;
  routeScore?: number;
  reason?: string;
}

export interface BridgeFundingPlan {
  asset: string;
  destinationChain: string;
  desiredAmount: string;
  availableOnDestination: string;
  deficit: string;
  sufficientOnDestination: boolean;
  totalAvailableAcrossTrackedChains: string;
  canFullyFund: boolean;
  recommendedSourceChain?: string;
  recommendedRouteReason?: string;
  quoteProvider?: string;
  quotedToAmount?: string;
  quoteTool?: string;
  steps: BridgeFundingStep[];
}
