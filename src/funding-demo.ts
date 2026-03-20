import { planBridgeFundingToCelo } from './funding/index.js';

const placeholderAddress = '0xF491df0fF428528d2b43128A92BC4254a5C3293b';
const desiredAmount = Number(process.argv[2] || '5');

async function main() {
  const plan = await planBridgeFundingToCelo(placeholderAddress, 'USDC', desiredAmount);
  console.log(JSON.stringify({ address: placeholderAddress, plan }, null, 2));
}

void main();
