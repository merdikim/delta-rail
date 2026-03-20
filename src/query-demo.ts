import { getBalancesForAsset } from './balance/index.js';
import { parseIntent } from './parser/index.js';

const placeholderAddress = '0xF491df0fF428528d2b43128A92BC4254a5C3293b';
const input = process.argv.slice(2).join(' ') || 'how much usdt do i have';

async function main() {
  const intent = parseIntent(input);

  if (intent.action !== 'check_balance' || !intent.asset) {
    console.log(JSON.stringify({ input, intent, error: 'Could not interpret this as a balance query.' }, null, 2));
    return;
  }

  const result = await getBalancesForAsset(placeholderAddress, intent.asset);
  console.log(JSON.stringify({ input, intent, address: placeholderAddress, result }, null, 2));
}

void main();
