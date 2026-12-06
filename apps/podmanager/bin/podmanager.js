#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { parseArgs } = require('util');
const { spawn, execFileSync } = require('child_process');
const express = require('express');
const pkg = require('../package.json');

function printHelp() {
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
}

function parsePort(rawPort) {
  if (rawPort === undefined) return undefined;

  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error(`❌ Invalid port: ${rawPort}`);
    process.exit(1);
  }
  return port;
}

/**
 * Resolve API and UI directories for both published npm tarballs and local monorepo runs.
 */
function resolveRuntimePaths() {
  const packagedSrcDir = path.resolve(__dirname, '../src');
  const isPackaged = fs.existsSync(path.join(packagedSrcDir, 'index.js'));

  return {
    srcDir: isPackaged ? packagedSrcDir : path.resolve(__dirname, '../../api/src'),
    uiDir: isPackaged ? path.resolve(__dirname, '../public') : path.resolve(__dirname, '../../ui/public'),
  };
}

function ensurePodmanAvailable() {
  try {
    execFileSync('podman', ['--version'], { stdio: 'ignore' });
  } catch {
    console.error('❌ Podman CLI not found in PATH. Please install Podman first: https://podman.io/docs/installation');
    process.exit(1);
  }
}

/**
 * Open the given URL in the user's default browser without keeping the child attached.
 */
function openBrowser(url) {
  const [command, args] =
    process.platform === 'darwin'
      ? ['open', [url]]
      : process.platform === 'win32'
        ? ['cmd', ['/c', 'start', '', url]]
        : ['xdg-open', [url]];

  const child = spawn(command, args, { stdio: 'ignore', detached: true });
  child.on('error', () => {});
  child.unref();
}

/**
 * Compose the static UI assets with the pure API application and SPA fallback.
 */
function createHostApp(srcDir, uiDir) {
  const { createApp } = require(path.join(srcDir, 'app'));
  const hostApp = express();

  hostApp.use(express.static(uiDir));
  hostApp.use(createApp());
  hostApp.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(uiDir, 'index.html'));
    }
    next();
  });

  return hostApp;
}

function main() {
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
    printHelp();
    process.exit(0);
  }

  if (values.version) {
    console.log(pkg.version);
    process.exit(0);
  }

  const port = parsePort(values.port);
  ensurePodmanAvailable();

  const { srcDir, uiDir } = resolveRuntimePaths();
  const { startServer } = require(path.join(srcDir, 'index'));

  startServer({
    port,
    host: values.host,
    app: createHostApp(srcDir, uiDir),
    onReady: ({ url }) => {
      if (values.open) {
        openBrowser(url);
      }
    },
  });
}

main();
