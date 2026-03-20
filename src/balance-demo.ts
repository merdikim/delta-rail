import { getNativeBalancesAcrossChains, getTrackedTokenBalances } from './balance/index.js';

const placeholderAddress = '0xF491df0fF428528d2b43128A92BC4254a5C3293b';

async function main() {
  const [nativeBalances, tokenBalances] = await Promise.all([
    getNativeBalancesAcrossChains(placeholderAddress),
    getTrackedTokenBalances(placeholderAddress),
  ]);

  console.log(JSON.stringify({
    address: placeholderAddress,
    nativeBalances,
    tokenBalances,
  }, null, 2));
}

void main();
