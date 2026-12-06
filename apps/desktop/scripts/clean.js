const fs = require('fs');
const path = require('path');

const desktopDir = path.resolve(__dirname, '..');

for (const folder of ['api', 'ui']) {
  fs.rmSync(path.join(desktopDir, folder), { recursive: true, force: true });
}
