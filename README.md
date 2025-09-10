# Pong WebXR

A multiplayer Pong game built with Colyseus, Express, TypeScript, and Three.js. The project is organized as a **pnpm** monorepo with separate client, server, and shared packages.

## Features

- Real-time multiplayer Pong using Colyseus
- WebXR-ready 3D graphics with Three.js (rendering now; XR hooks can be added)
- Shared TypeScript types across packages
- Fast iteration with Vite (client) + tsx (server)

## Project Structure

```text
pong-web-xr/
├── apps/
│   ├── client/      # Vite + Three.js frontend
│   └── server/      # Colyseus + Express backend
├── packages/
│   └── shared/      # Shared TypeScript types
├── pnpm-workspace.yaml
├── tsconfig.base.json
```

## Getting Started

### Prerequisites

- Node.js v18 (recommended; v20+ may break older Colyseus releases)
- pnpm ([https://pnpm.io/](https://pnpm.io/))
- nvm for Windows (optional, for Node version management)

### Install dependencies

```powershell
pnpm install
```

### Run development servers

```powershell
pnpm -r dev
```

The server listens on `http://localhost:2567` (health check: `/healthz`).
The client runs on `http://localhost:5173`.

### Local Multiplayer (Same Machine)

You can simulate multiple players locally:

1. Start both services: `pnpm -r dev`.
2. Open multiple browser windows (or different browsers) at `http://localhost:5173`.
3. In each window:
   - Click "Take A" or "Take B" to claim a paddle.
   - Click "Ready" to mark yourself ready.
4. Move the mouse vertically to control your paddle (Y axis). Each window controls only its claimed seat.
5. Score tracking and ball physics are synchronized by the server.

Tip: Drag windows to different monitors for a couch‑style experience.

### Environment Variables (Optional)

The client auto-connects to `ws://localhost:2567`. To override:

Create `apps/client/.env`:

```env
VITE_WS_URL=ws://192.168.1.50:2567
```

Restart the client dev server afterwards.

### Build for Production

```powershell
pnpm -r build
```

Then serve the client build (e.g. with `vite preview`) and run the server with:

```powershell
pnpm --filter ./apps/server start
```

## Troubleshooting

- Use Node.js v18 for best compatibility with Colyseus `0.14.x`.
- Missing native module / Rollup binary issues: `pnpm install --force`.
- Colyseus schema errors under newer Node versions: downgrade Node (v18) or upgrade Colyseus & schema together.
- WebSocket connection fails: confirm server running and firewall allows port 2567.
- Hot reload not triggering (server): ensure `tsx` is installed and you're running the `dev` script.

### Clean Reset

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item pnpm-lock.yaml
pnpm install
```

## License

MIT

## Credits

- [Colyseus](https://colyseus.io/)
- [Three.js](https://threejs.org/)
- [Vite](https://vitejs.dev/)

---
Happy hacking!
