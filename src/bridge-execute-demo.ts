import { executeUsdcBridgeToCelo } from './bridge/execute.js';

const fromChainId = Number(process.argv[2]);
const amount = process.argv[3];

async function main() {
  if (!fromChainId || !amount) {
    console.error('Usage: npm run bridge -- <fromChainId> <amount-usdc>');
    process.exit(1);
  }

  const result = await executeUsdcBridgeToCelo({ fromChainId, amount });
  console.log(JSON.stringify(result, null, 2));
}

void main();
