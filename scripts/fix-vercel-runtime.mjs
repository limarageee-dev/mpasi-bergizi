import fs from 'node:fs';
import path from 'node:path';

const TARGET_RUNTIME = 'nodejs22.x';
const functionsDir = path.resolve('.vercel/output/functions');

function updateRuntimeConfigs(dir) {
  if (!fs.existsSync(dir)) return 0;
  let updatedCount = 0;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      updatedCount += updateRuntimeConfigs(fullPath);
    } else if (entry.isFile() && entry.name === '.vc-config.json') {
      const content = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      if (typeof content.runtime === 'string' && content.runtime.startsWith('nodejs')) {
        content.runtime = TARGET_RUNTIME;
        fs.writeFileSync(fullPath, JSON.stringify(content, null, '\t'));
        updatedCount += 1;
      }
    }
  }

  return updatedCount;
}

const count = updateRuntimeConfigs(functionsDir);
console.log(`[fix-vercel-runtime] Updated ${count} .vc-config.json file(s) to ${TARGET_RUNTIME}.`);
