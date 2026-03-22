import { sendUsdcIntentWithAutoBridge } from './flow/index.js';

const recipientInput = process.argv[2];
const amount = process.argv[3];

async function main() {
  if (!recipientInput || !amount) {
    console.error('Usage: npm run send -- <recipient-ens-or-address> <amount-usdc>');
    process.exit(1);
  }

  const result = await sendUsdcIntentWithAutoBridge({ recipientInput, amount });
  console.log(JSON.stringify(result, null, 2));
}

void main();
