import { parseIntent } from './parser/index.js';
import { buildPreview } from './simulator/index.js';
import { createMockReceipt } from './receipt/index.js';
import { loadSessionAccount } from './session/index.js';

const sample = 'Send 2 CELO tomerkim.eth';

async function main() {
  const session = loadSessionAccount();
  const intent = parseIntent(sample);
  const preview = await buildPreview(intent);
  const receipt = createMockReceipt(intent, preview);

  console.log(JSON.stringify({ sessionAddress: session.address, intent, preview, receipt }, null, 2));
}

void main();
