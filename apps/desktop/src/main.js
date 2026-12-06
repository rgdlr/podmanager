const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { app, BrowserWindow, shell, dialog } = require('electron');
const express = require('express');

const bundledApiDir = path.resolve(__dirname, '../api');
const isBundled = fs.existsSync(path.join(bundledApiDir, 'index.js'));

const apiSrcDir = isBundled
  ? bundledApiDir
  : path.resolve(__dirname, '../../api/src');

const uiDir = isBundled
  ? path.resolve(__dirname, '../ui')
  : path.resolve(__dirname, '../../ui/public');

let server = null;
let mainWindow = null;

function checkPodman() {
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

function createWindow(url) {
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
    if (!targetUrl.startsWith(url)) {
      shell.openExternal(targetUrl);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.loadURL(url);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  if (!checkPodman()) {
    dialog.showErrorBox(
      'Podman Not Found',
      'Podman CLI was not found in your PATH. Please install Podman before running Podmanager.'
    );
    app.quit();
    return;
  }

  const { startServer } = require(path.join(apiSrcDir, 'index'));
  const hostApp = createHostApp();

  server = startServer({
    port: 0,
    host: '127.0.0.1',
    app: hostApp,
    onReady: ({ url }) => {
      createWindow(url);
    },
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && server) {
      const { port } = server.address();
      createWindow(`http://127.0.0.1:${port}`);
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
    if (typeof server.closeAllConnections === 'function') {
      server.closeAllConnections();
    }
    server = null;
  }
});
