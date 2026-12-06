const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { app, BrowserWindow, shell, dialog } = require('electron');
const express = require('express');

const LOOPBACK_HOST = '127.0.0.1';
const EPHEMERAL_PORT = 0;

function resolveRuntimePaths() {
  const bundledApiDir = path.resolve(__dirname, '../api');
  const isBundled = fs.existsSync(path.join(bundledApiDir, 'index.js'));

  return {
    apiSrcDir: isBundled ? bundledApiDir : path.resolve(__dirname, '../../api/src'),
    uiDir: isBundled ? path.resolve(__dirname, '../ui') : path.resolve(__dirname, '../../ui/public'),
  };
}

const { apiSrcDir, uiDir } = resolveRuntimePaths();

let server = null;
let mainWindow = null;

function isPodmanAvailable() {
  try {
    execFileSync('podman', ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function createHostApp() {
  const { createApp } = require(path.join(apiSrcDir, 'app'));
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

function createWindow(appUrl) {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    title: 'Podmanager',
    icon: path.join(uiDir, 'podmanager.webp'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url: targetUrl }) => {
    const isExternalUrl = !targetUrl.startsWith(appUrl);
    if (isExternalUrl) {
      shell.openExternal(targetUrl);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.loadURL(appUrl);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function forceCloseActiveConnections(httpServer) {
  if (typeof httpServer.closeAllConnections === 'function') {
    httpServer.closeAllConnections();
  }
}

app.whenReady().then(() => {
  if (!isPodmanAvailable()) {
    dialog.showErrorBox(
      'Podman Not Found',
      'Podman CLI was not found in your PATH. Please install Podman before running Podmanager.'
    );
    app.quit();
    return;
  }

  const { startServer } = require(path.join(apiSrcDir, 'index'));

  server = startServer({
    port: EPHEMERAL_PORT,
    host: LOOPBACK_HOST,
    app: createHostApp(),
    onReady: ({ url }) => {
      createWindow(url);
    },
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && server) {
      const { port } = server.address();
      createWindow(`http://${LOOPBACK_HOST}:${port}`);
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  if (server) {
    server.close();
    forceCloseActiveConnections(server);
    server = null;
  }
});
