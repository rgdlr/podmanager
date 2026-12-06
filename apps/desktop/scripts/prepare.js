const fs = require('fs');
const path = require('path');

const desktopDir = path.resolve(__dirname, '..');
const apiSrcDir = path.resolve(desktopDir, '../api/src');
const uiPublicDir = path.resolve(desktopDir, '../ui/public');

const targetApiDir = path.join(desktopDir, 'api');
const targetUiDir = path.join(desktopDir, 'ui');

for (const dir of [targetApiDir, targetUiDir]) {
  fs.rmSync(dir, { recursive: true, force: true });
}

fs.cpSync(apiSrcDir, targetApiDir, { recursive: true });
fs.cpSync(uiPublicDir, targetUiDir, { recursive: true });

console.log('🖥️  Prepared apps/desktop with api/ and ui/ for packaging.');
