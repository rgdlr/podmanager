const fs = require('fs');
const path = require('path');

const cliDir = path.resolve(__dirname, '..');

for (const entry of ['src', 'public', 'README.md', 'LICENSE']) {
  fs.rmSync(path.join(cliDir, entry), { recursive: true, force: true });
}
