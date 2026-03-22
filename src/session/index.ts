import 'dotenv/config';
import { privateKeyToAccount } from 'viem/accounts';

export function loadSessionAccount() {
  const privateKey = process.env.DELTA_RAIL_SESSION_PRIVATE_KEY as `0x${string}` | undefined;
  const configuredAddress = process.env.DELTA_RAIL_SESSION_ADDRESS;

  if (!privateKey) {
    throw new Error('Missing DELTA_RAIL_SESSION_PRIVATE_KEY in .env');
  }

  const account = privateKeyToAccount(privateKey);

  if (configuredAddress && configuredAddress.toLowerCase() !== account.address.toLowerCase()) {
    throw new Error('DELTA_RAIL_SESSION_ADDRESS does not match the derived session account address');
  }

  return {
    account,
    address: account.address,
  };
}
