<p align="center">
  <img src="apps/ui/public/podmanager.webp" width="88" height="88" alt="Podmanager Logo" style="border-radius: 18px;" />
</p>

# Podmanager

Lightweight, native Web GUI for rootless and rootful **Podman** environments — no daemon or socket setup required.

[![Podman](https://img.shields.io/badge/Podman-v4%2B-892CA0?logo=podman&logoColor=white)](https://podman.io/)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js&logoColor=white)](#-quick-start)
[![npm](https://img.shields.io/npm/v/podmanager?color=cb3837&logo=npm)](https://www.npmjs.com/package/podmanager)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![Podmanager Dashboard](apps/landing/public/dashboard.webp)

## 🚀 Quick Start

Requires **Podman** (v4+) in `$PATH` and **Node.js** (v20+).

```bash
npx podmanager --open
```

### CLI Options

| Flag               | Env    | Default   | Description                      |
| :----------------- | :----- | :-------- | :------------------------------- |
| `-p, --port <num>` | `PORT` | `3030`    | HTTP listening port              |
| `-H, --host <ip>`  | `HOST` | `0.0.0.0` | Network interface (`127.0.0.1` for local-only) |
| `-o, --open`       | —      | `false`   | Open automatically in browser    |
| `-v, --version`    | —      | —         | Print version                    |

```bash
npx podmanager --port 8080 --host 127.0.0.1
```

## ✨ Key Features

- **Containers & Terminal:** Start, stop, pause, inspect OCI configs, stream live logs (SSE), and run `exec` commands in-browser.
- **First-Class Pods:** Full multi-container pod lifecycle, shared networking, and port mappings.
- **Images, Volumes & Networks:** Browse, pull with live progress logs, deploy in one click, and prune unused resources.
- **Live Event Stream:** Real-time Podman event feed via Server-Sent Events (SSE).
- **Desktop App:** Available via Electron (`npm run start:desktop` / `npm run build:desktop` from source).

## ⚡ Why Podmanager?

| Feature                  | Podmanager             | Portainer                      | Cockpit-Podman            |
| :----------------------- | :--------------------- | :----------------------------- | :------------------------ |
| **Rootless Podman**      | ✅ Native               | ⚠️ Socket setup required        | ✅ Native                  |
| **Native Pods**          | ✅ First-class          | ❌ Docker focused               | ⚠️ Basic                   |
| **Daemon / Socket Free** | ✅ Direct CLI           | ❌ Socket required              | ❌ Requires cockpit-bridge |
| **Memory Footprint**     | ⚡ **< 30 MB RAM**      | 🐢 ~150–250 MB                  | 🐢 System service overhead |
| **Live Streaming**       | ✅ SSE (Logs & Events)  | ⚠️ Polling / WebSocket          | ⚠️ Polling                 |

## 📚 Documentation

- [REST & SSE API Reference](apps/api/README.md)
- [Contributing & Local Development](CONTRIBUTING.md)
- [MIT License](LICENSE)
