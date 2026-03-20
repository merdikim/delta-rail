import { createPublicClient, getAddress, http, isAddress } from 'viem';
import { mainnet } from 'viem/chains';

export interface ResolvedRecipient {
  input: string;
  type: 'address' | 'ens' | 'unknown';
  normalized: string;
  address?: string;
  warnings: string[];
}

const ensClient = createPublicClient({
  chain: mainnet,
  transport: http(),
});

export async function resolveRecipient(input: string): Promise<ResolvedRecipient> {
  const value = input.trim();
  const warnings: string[] = [];

  if (isAddress(value)) {
    return {
      input,
      type: 'address',
      normalized: getAddress(value),
      address: getAddress(value),
      warnings,
    };
  }

  if (value.toLowerCase().endsWith('.eth')) {
    try {
      const address = await ensClient.getEnsAddress({ name: value.toLowerCase() });

      if (!address) {
        return {
          input,
          type: 'ens',
          normalized: value.toLowerCase(),
          warnings: ['ENS name did not resolve to an address.'],
        };
      }

      return {
        input,
        type: 'ens',
        normalized: value.toLowerCase(),
        address: getAddress(address),
        warnings,
      };
    } catch (error) {
      warnings.push(`ENS resolution failed: ${error instanceof Error ? error.message : String(error)}`);
      return {
        input,
        type: 'ens',
        normalized: value.toLowerCase(),
        warnings,
      };
    }
  }

  return {
    input,
    type: 'unknown',
    normalized: value,
    warnings: ['Recipient is neither a valid address nor a supported ENS name.'],
  };
}
