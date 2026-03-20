import { createPublicClient, formatEther, formatUnits, getAddress, http } from 'viem';
import { arbitrum, base, celo, linea, mainnet, optimism, polygon, scroll, zkSync } from 'viem/chains';

const erc20Abi = [
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'decimals',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
  },
  {
    type: 'function',
    name: 'symbol',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
  },
] as const;

export interface ChainBalanceResult {
  chain: string;
  symbol: string;
  address: string;
  wei?: string;
  formatted?: string;
  rpcUrl?: string;
  error?: string;
}

export interface TokenBalanceResult {
  chain: string;
  token: string;
  tokenAddress: string;
  holder: string;
  raw?: string;
  formatted?: string;
  decimals?: number;
  rpcUrl?: string;
  error?: string;
}

const nativeBalanceChains = [optimism, arbitrum, base, scroll, zkSync, linea, polygon, mainnet] as const;

const tokenRegistry = [
  { chain: mainnet, token: 'USDC', address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' },
  { chain: optimism, token: 'USDC', address: '0x0b2C639c533813f4Aa9D7837CaF62653d097FF85' },
  { chain: arbitrum, token: 'USDC', address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' },
  { chain: base, token: 'USDC', address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' },
  { chain: polygon, token: 'USDC', address: '0x3c499c542cEF5E3811e1192ce70d8cc03d5c3359' },
  { chain: celo, token: 'USDC', address: '0xceba9300f2b948710d2653dd7b07f33a8b32118c' },
  { chain: celo, token: 'cUSD', address: '0x765de816845861e75a25fca122bb6898b8b1282a' },
] as const;

export async function getNativeBalancesAcrossChains(inputAddress: string): Promise<ChainBalanceResult[]> {
  const address = getAddress(inputAddress);

  const results = await Promise.all(
    nativeBalanceChains.map(async (chain) => {
      try {
        const client = createPublicClient({ chain, transport: http() });
        const balance = await client.getBalance({ address });

        return {
          chain: chain.name,
          symbol: chain.nativeCurrency.symbol,
          address,
          wei: balance.toString(),
          formatted: formatEther(balance),
          rpcUrl: chain.rpcUrls.default.http[0],
        } satisfies ChainBalanceResult;
      } catch (error) {
        return {
          chain: chain.name,
          symbol: chain.nativeCurrency.symbol,
          address,
          rpcUrl: chain.rpcUrls.default.http[0],
          error: error instanceof Error ? error.message : String(error),
        } satisfies ChainBalanceResult;
      }
    })
  );

  return results;
}

export async function getTrackedTokenBalances(inputAddress: string): Promise<TokenBalanceResult[]> {
  const holder = getAddress(inputAddress);

  const results = await Promise.all(
    tokenRegistry.map(async ({ chain, token, address }) => {
      try {
        const client = createPublicClient({ chain, transport: http() });
        const tokenAddress = getAddress(address);

        const [rawBalance, decimals, symbol] = await Promise.all([
          (client as any).readContract({ address: tokenAddress, abi: erc20Abi, functionName: 'balanceOf', args: [holder] }),
          (client as any).readContract({ address: tokenAddress, abi: erc20Abi, functionName: 'decimals' }),
          (client as any).readContract({ address: tokenAddress, abi: erc20Abi, functionName: 'symbol' }),
        ]);

        return {
          chain: chain.name,
          token: symbol || token,
          tokenAddress,
          holder,
          raw: rawBalance.toString(),
          formatted: formatUnits(rawBalance, decimals),
          decimals,
          rpcUrl: chain.rpcUrls.default.http[0],
        } satisfies TokenBalanceResult;
      } catch (error) {
        return {
          chain: chain.name,
          token,
          tokenAddress: getAddress(address),
          holder,
          rpcUrl: chain.rpcUrls.default.http[0],
          error: error instanceof Error ? error.message : String(error),
        } satisfies TokenBalanceResult;
      }
    })
  );

  return results;
}

export async function getBalancesForAsset(inputAddress: string, asset: string): Promise<{ native: ChainBalanceResult[]; tokens: TokenBalanceResult[] }> {
  const normalized = asset.toUpperCase();

  if (normalized === 'ETH') {
    const native = await getNativeBalancesAcrossChains(inputAddress);
    return {
      native: native.filter((item) => item.symbol === 'ETH'),
      tokens: [],
    };
  }

  if (normalized === 'CELO') {
    const native = await getNativeBalancesAcrossChains(inputAddress);
    return {
      native: [
        {
          chain: 'Celo',
          symbol: 'CELO',
          address: getAddress(inputAddress),
          formatted: 'not checked yet',
          error: 'Native CELO balance query is not yet wired into the cross-chain native checker.',
        },
      ],
      tokens: normalized === 'CELO' ? [] : [],
    };
  }

  const tokens = await getTrackedTokenBalances(inputAddress);
  return {
    native: [],
    tokens: tokens.filter((item) => item.token.toUpperCase() === normalized || assetAliases(normalized).includes(item.token.toUpperCase())),
  };
}

function assetAliases(asset: string): string[] {
  if (asset === 'CUSD') return ['USDM'];
  return [];
}
