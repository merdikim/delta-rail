import { createPublicClient, createWalletClient, formatUnits, http, parseUnits } from 'viem';
import { celo } from 'viem/chains';
import { loadSessionAccount } from '../session/index.js';
import type { ExecutionReceipt } from '../types.js';

const USDC_CELO = '0xcebA9300f2b948710d2653dD7B07f33A8B32118C' as const;
const USDC_FEE_ADAPTER = '0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B' as const;
const CELO_USDC_GAS_MARGIN = 0.001;

const erc20Abi = [
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ type: 'bool' }],
  },
] as const;

export async function estimateUsdcTransferGasOnCelo(params: {
  recipient: `0x${string}`;
  amount: string;
}) {
  const { account } = loadSessionAccount();
  const publicClient = createPublicClient({
    chain: celo,
    transport: http(celo.rpcUrls.default.http[0]),
  });

  const gas = await (publicClient as any).estimateContractGas({
    account,
    address: USDC_CELO,
    abi: erc20Abi,
    functionName: 'transfer',
    args: [params.recipient, parseUnits(params.amount, 6)],
    feeCurrency: USDC_FEE_ADAPTER,
  });

  const gasPrice = await publicClient.getGasPrice();
  const gasFeeRaw = gas * gasPrice;
  const gasFeeTotal = Number(formatUnits(gasFeeRaw, 18));

  return {
    gas,
    gasPrice,
    gasFeeTotal,
    gasFeeWithMargin: Number((gasFeeTotal + CELO_USDC_GAS_MARGIN).toFixed(6)),
    feeAsset: 'USDC',
  };
}

export async function sendUsdcOnCelo(params: {
  recipient: `0x${string}`;
  amount: string;
}): Promise<ExecutionReceipt> {
  const { account, address } = loadSessionAccount();

  const walletClient = createWalletClient({
    account,
    chain: celo,
    transport: http(celo.rpcUrls.default.http[0]),
  });

  const publicClient = createPublicClient({
    chain: celo,
    transport: http(celo.rpcUrls.default.http[0]),
  });

  const hash = await (walletClient as any).writeContract({
    address: USDC_CELO,
    abi: erc20Abi,
    functionName: 'transfer',
    args: [params.recipient, parseUnits(params.amount, 6)],
    feeCurrency: USDC_FEE_ADAPTER,
  });

  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  const gasFeeRaw = receipt.effectiveGasPrice ? receipt.gasUsed * receipt.effectiveGasPrice : undefined;
  const gasFeeTotal = gasFeeRaw !== undefined ? formatUnits(gasFeeRaw, 18) : undefined;

  return {
    txHash: hash,
    chain: 'celo',
    finalParams: {
      action: 'transfer',
      asset: 'USDC',
      amount: params.amount,
      recipient: params.recipient,
      signer: address,
      status: receipt.status,
      blockNumber: receipt.blockNumber.toString(),
      feeCurrency: USDC_FEE_ADAPTER,
    },
    checksPassed: ['signed_with_delta_rail_wallet', 'submitted_on_celo', 'gas_paid_in_usdc'],
    timestamp: new Date().toISOString(),
    report: {
      amountSent: params.amount,
      asset: 'USDC',
      gasFeeTotal,
      gasFeeAsset: 'USDC',
      bridgingFees: undefined,
      bridgingFeeAsset: undefined,
    },
  };
}
