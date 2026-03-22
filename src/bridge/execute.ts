import { createConfig, EVM, executeRoute, getRoutes } from '@lifi/sdk';
import type { Chain } from 'viem';
import { createWalletClient, http } from 'viem';
import { arbitrum, base, celo, mainnet, optimism, polygon } from 'viem/chains';
import { loadSessionAccount } from '../session/index.js';

const chains: Chain[] = [mainnet, optimism, arbitrum, base, polygon, celo];

const usdcAddresses: Record<number, `0x${string}`> = {
  1: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  10: '0x0b2C639c533813f4Aa9D7837CaF62653d097FF85',
  42161: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
  8453: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  137: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
  42220: '0xcebA9300f2b948710d2653dD7B07f33A8B32118C',
};

let configured = false;

function ensureLifiConfigured() {
  if (configured) return;

  const { account } = loadSessionAccount();
  const defaultChain = base;

  createConfig({
    integrator: 'delta-rail',
    providers: [
      EVM({
        getWalletClient: async () =>
          createWalletClient({
            account,
            chain: defaultChain,
            transport: http(defaultChain.rpcUrls.default.http[0]),
          }),
        switchChain: async (chainId) => {
          const chain = chains.find((item) => item.id === chainId);
          if (!chain) {
            throw new Error(`Unsupported chain for bridge execution: ${chainId}`);
          }
          return createWalletClient({
            account,
            chain,
            transport: http(chain.rpcUrls.default.http[0]),
          });
        },
      }),
    ],
  });

  configured = true;
}

export async function executeUsdcBridgeToCelo(params: {
  fromChainId: number;
  amount: string;
  toAddress?: `0x${string}`;
}) {
  ensureLifiConfigured();

  const { address } = loadSessionAccount();
  const fromToken = usdcAddresses[params.fromChainId];
  const toToken = usdcAddresses[42220];

  if (!fromToken) {
    throw new Error(`Unsupported fromChainId for USDC bridge: ${params.fromChainId}`);
  }

  const routes = await getRoutes({
    fromChainId: params.fromChainId,
    toChainId: 42220,
    fromTokenAddress: fromToken,
    toTokenAddress: toToken,
    fromAmount: String(Math.round(Number(params.amount) * 1_000_000)),
    fromAddress: address,
    toAddress: params.toAddress || address,
    options: {
      order: 'FASTEST',
      slippage: 0.005,
    },
  });

  const route = routes.routes[0];
  if (!route) {
    throw new Error('No executable bridge route returned by LI.FI');
  }

  const executedRoute = await executeRoute(route, {
    updateRouteHook(updatedRoute) {
      const step = updatedRoute.steps?.find((item) => item.execution?.process?.length);
      const lastProcess = step?.execution?.process?.at(-1);
      if (lastProcess?.txHash) {
        console.log(`[bridge] ${lastProcess.type}: ${lastProcess.txHash}`);
      }
    },
    acceptExchangeRateUpdateHook: async () => true,
  });

  return executedRoute;
}
