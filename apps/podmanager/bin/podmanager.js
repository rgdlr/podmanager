#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { parseArgs } = require('util');
const { spawn, execFileSync } = require('child_process');
const express = require('express');
const pkg = require('../package.json');

const { values } = parseArgs({
  options: {
    port: { type: 'string', short: 'p' },
    host: { type: 'string', short: 'H' },
    open: { type: 'boolean', short: 'o', default: false },
    version: { type: 'boolean', short: 'v', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
  strict: true,
});

if (values.help) {
  console.log(`
podmanager v${pkg.version} - ${pkg.description}

Usage:
  podmanager [options]

Options:
  -p, --port <port>   Port to listen on (default: 3030 or $PORT)
  -H, --host <host>   Host to bind to (default: 0.0.0.0 or $HOST)
  -o, --open          Open Podmanager in the default browser
  -v, --version       Show version number
  -h, --help          Show this help message
`);
  process.exit(0);
}

if (values.version) {
  console.log(pkg.version);
  process.exit(0);
}

let port;
if (values.port !== undefined) {
  port = Number(values.port);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error(`❌ Invalid port: ${values.port}`);
    process.exit(1);
  }
}

const packagedSrcDir = path.resolve(__dirname, '../src');
const isPackaged = fs.existsSync(path.join(packagedSrcDir, 'index.js'));

const srcDir = isPackaged
  ? packagedSrcDir
  : path.resolve(__dirname, '../../api/src');

const uiDir = isPackaged
  ? path.resolve(__dirname, '../public')
  : path.resolve(__dirname, '../../ui/public');

function openBrowser(url) {
  const cmd =
    process.platform === 'darwin'
      ? ['open', [url]]
      : process.platform === 'win32'
        ? ['cmd', ['/c', 'start', '', url]]
        : ['xdg-open', [url]];

  const child = spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true });
  child.on('error', () => {});
  child.unref();
}

try {
  execFileSync('podman', ['--version'], { stdio: 'ignore' });
} catch {
  console.error('❌ Podman CLI not found in PATH. Please install Podman first: https://podman.io/docs/installation');
  process.exit(1);
}

const { createApp } = require(path.join(srcDir, 'app'));
const { startServer } = require(path.join(srcDir, 'index'));

const hostApp = express();
hostApp.use(express.static(uiDir));
hostApp.use(createApp());
hostApp.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    return res.sendFile(path.join(uiDir, 'index.html'));
  }
  next();
});

startServer({
  port,
  host: values.host,
  app: hostApp,
  onReady: ({ url }) => {
    if (values.open) {
      openBrowser(url);
    }
  },
});
