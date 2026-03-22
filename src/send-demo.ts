import { sendUsdcIntentWithAutoBridge } from './flow/index.js';

const recipientInput = process.argv[2];
const amount = process.argv[3];

async function main() {
  if (!recipientInput || !amount) {
    console.error(JSON.stringify({
      status: 'failed',
      reason: 'Usage: npm run send -- <recipient-ens-or-address> <amount-usdc>',
    }, null, 2));
    process.exit(1);
  }

  try {
    const result = await sendUsdcIntentWithAutoBridge({ recipientInput, amount });
    console.log(JSON.stringify(result, null, 2));
    if (result.status !== 'completed') {
      process.exit(1);
    }
  } catch (error) {
    console.error(JSON.stringify({
      status: 'failed',
      stage: 'unexpected_error',
      reason: error instanceof Error ? error.message : String(error),
    }, null, 2));
    process.exit(1);
  }
}

void main();
