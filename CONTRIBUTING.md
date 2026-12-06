# Contributing to Podmanager 🤝

Thank you for your interest in contributing to **Podmanager**!

## 🛠️ Development Setup

### Prerequisites
- **Node.js** v20.0.0 or higher
- **Podman** v4.0.0 or higher (rootless or rootful)
- **Git**

### Getting Started

```bash
git clone https://github.com/rgdlr/podmanager.git
cd podmanager
npm install
npm start
```

The app will be available at `http://localhost:3030` (override with `PORT` and `HOST` environment variables).

## 🏗️ Monorepo Structure

Podmanager uses **npm workspaces** (`@podmanager/root`) with strict separation of responsibilities:

| Workspace | Path | Role |
| :--- | :--- | :--- |
| **`@podmanager/api`** | `apps/api` | Pure REST/SSE Express backend & Podman CLI service (no UI coupling) |
| **`@podmanager/ui`** | `apps/ui` | Zero-build HTML5/CSS/Vanilla JS single-page application |
| **`podmanager`** | `apps/podmanager` | Publishable npm CLI (`npx podmanager`) composing API + UI |
| **`@podmanager/desktop`** | `apps/desktop` | Electron desktop app (`AppImage` / `.deb` / `dmg` / `nsis`) composing API + UI |
| **`@podmanager/landing`** | `apps/landing` | Standalone product landing page |

### Workspace Commands

```bash
npm start                  # Start CLI (UI + API)
npm run start:api          # Start pure API server only
npm run start:desktop      # Start Electron desktop app
npm run start:landing      # Start landing page preview
npm run build:desktop      # Build desktop installers (AppImage / deb)
npm run pack               # Test npm tarball for podmanager
npm test                   # Run all API & lifecycle tests
```

## 🧪 Testing

Automated tests live under `apps/api/test/`:

- **`apps/api/test/api.test.js`**: Verifies all GET API endpoints.
- **`apps/api/test/lifecycle.test.js`**: Verifies pod and volume creation/deletion lifecycles.

Always run `npm test` before opening a Pull Request. When adding endpoints or features, include corresponding tests for success and error cases.

## 📐 Code Conventions

- **SOLID & KISS:** Keep functions small, single-purpose, and decoupled across routes, middlewares, and services.
- **Self-Explanatory Code (Zero Comments):** Write clear, descriptive symbol names in English so the code documents itself without comments.
- **File Naming (`apps/api`):** Use singular suffixes (`*.route.js`, `*.middleware.js`, `*.service.js`).
- **Zero Frontend Build Step:** Keep `apps/ui` in clean modern ES6+ vanilla JS without bundlers or frameworks.
- **Security First:** Never use `child_process.exec` with string concatenation; always pass argument arrays to `execFile` or `spawn` in `podman.service.js`, and validate/sanitize all request inputs.

## 📬 Pull Requests

1. Branch from `main`: `git checkout -b feat/your-feature`
2. Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `docs:`).
3. Ensure `npm test` passes.
4. Push your branch and open a Pull Request on GitHub.

## 📄 License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
