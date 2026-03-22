import { resolveRecipient } from './resolver/index.js';
import { sendUsdcOnCelo } from './executor/index.js';

const recipientInput = process.argv[2];
const amount = process.argv[3];

async function main() {
  if (!recipientInput || !amount) {
    console.error('Usage: npm run execute -- <recipient-ens-or-address> <amount-usdc>');
    process.exit(1);
  }

  const resolved = recipientInput.endsWith('.eth')
    ? await resolveRecipient(recipientInput)
    : { address: recipientInput as `0x${string}` };

  if (!resolved.address) {
    throw new Error(`Could not resolve recipient: ${recipientInput}`);
  }

  const receipt = await sendUsdcOnCelo({
    recipient: resolved.address as `0x${string}`,
    amount,
  });

  console.log(JSON.stringify(receipt, null, 2));
}

void main();
