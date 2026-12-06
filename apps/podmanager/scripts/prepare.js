const fs = require('fs');
const path = require('path');

const cliDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(cliDir, '../..');
const apiSrcDir = path.resolve(cliDir, '../api/src');
const uiPublicDir = path.resolve(cliDir, '../ui/public');

const targetSrcDir = path.join(cliDir, 'src');
const targetPublicDir = path.join(cliDir, 'public');

for (const dir of [targetSrcDir, targetPublicDir]) {
  fs.rmSync(dir, { recursive: true, force: true });
}

fs.cpSync(apiSrcDir, targetSrcDir, { recursive: true });
fs.cpSync(uiPublicDir, targetPublicDir, { recursive: true });
fs.copyFileSync(path.join(rootDir, 'README.md'), path.join(cliDir, 'README.md'));
fs.copyFileSync(path.join(rootDir, 'LICENSE'), path.join(cliDir, 'LICENSE'));

console.log('📦 Prepared apps/podmanager with src/, public/, README.md, and LICENSE for packaging.');
