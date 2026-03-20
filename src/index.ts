import { parseIntent } from './parser/index.js';
import { buildPreview } from './simulator/index.js';
import { createMockReceipt } from './receipt/index.js';

const sample = 'Send 2 CELO tomerkim.eth';

async function main() {
  const intent = parseIntent(sample);
  const preview = await buildPreview(intent);
  const receipt = createMockReceipt(intent, preview);

  console.log(JSON.stringify({ intent, preview, receipt }, null, 2));
}

void main();
