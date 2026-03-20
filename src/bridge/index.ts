const usdcAddresses: Record<string, { chainId: number; address: string }> = {
  'Ethereum': { chainId: 1, address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' },
  'OP Mainnet': { chainId: 10, address: '0x0b2C639c533813f4Aa9D7837CaF62653d097FF85' },
  'Arbitrum One': { chainId: 42161, address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' },
  'Base': { chainId: 8453, address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' },
  'Polygon': { chainId: 137, address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359' },
  'Celo': { chainId: 42220, address: '0xcebA9300f2b948710d2653dD7B07f33A8B32118C' },
};

export interface BridgeQuoteResult {
  provider: string;
  tool?: string;
  fromChain: string;
  toChain: string;
  fromAmount: string;
  toAmount?: string;
  toAmountMin?: string;
  raw?: unknown;
  error?: string;
}

export async function getBridgeQuote(params: {
  fromChain: string;
  toChain: string;
  amount: string;
  fromAddress: string;
  asset: 'USDC';
}): Promise<BridgeQuoteResult> {
  if (process.env.UNISWAP_API_KEY) {
    return {
      provider: 'uniswap',
      fromChain: params.fromChain,
      toChain: params.toChain,
      fromAmount: params.amount,
      error: 'Uniswap partner routing is preferred when configured, but the live Uniswap bridge quote integration is not implemented yet.',
    };
  }

  return getLifiQuote(params);
}

async function getLifiQuote(params: {
  fromChain: string;
  toChain: string;
  amount: string;
  fromAddress: string;
  asset: 'USDC';
}): Promise<BridgeQuoteResult> {
  const from = usdcAddresses[params.fromChain];
  const to = usdcAddresses[params.toChain];
  if (!from || !to) {
    return {
      provider: 'lifi',
      fromChain: params.fromChain,
      toChain: params.toChain,
      fromAmount: params.amount,
      error: 'Unsupported chain mapping for live quote lookup.',
    };
  }

  try {
    const amountBaseUnits = String(Math.round(Number(params.amount) * 1_000_000));
    const url = new URL('https://li.quest/v1/quote');
    url.searchParams.set('fromChain', String(from.chainId));
    url.searchParams.set('toChain', String(to.chainId));
    url.searchParams.set('fromToken', from.address);
    url.searchParams.set('toToken', to.address);
    url.searchParams.set('fromAmount', amountBaseUnits);
    url.searchParams.set('fromAddress', params.fromAddress);

    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) {
      return {
        provider: 'lifi',
        fromChain: params.fromChain,
        toChain: params.toChain,
        fromAmount: params.amount,
        error: data?.message || `Quote request failed with status ${res.status}`,
        raw: data,
      };
    }

    return {
      provider: 'lifi',
      tool: data.toolDetails?.name || data.tool,
      fromChain: params.fromChain,
      toChain: params.toChain,
      fromAmount: params.amount,
      toAmount: data.estimate?.toAmount ? String(Number(data.estimate.toAmount) / 1_000_000) : undefined,
      toAmountMin: data.estimate?.toAmountMin ? String(Number(data.estimate.toAmountMin) / 1_000_000) : undefined,
      raw: data,
    };
  } catch (error) {
    return {
      provider: 'lifi',
      fromChain: params.fromChain,
      toChain: params.toChain,
      fromAmount: params.amount,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
