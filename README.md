# Bill Splitter

A full-stack bill-splitting app: React (Vite) frontend, Express API, and PostgreSQL via Drizzle ORM. The repo is a **pnpm workspace** (no Replit-specific runtime required).

## Layout

| Path | Role |
|------|------|
| `apps/web` | Frontend: `src/` (React), `public/` (static assets) |
| `apps/api` | Backend: Express app bundled with esbuild → `dist/` |
| `lib/db` | Drizzle schema, Postgres pool, `drizzle-kit` config |
| `lib/api-zod` | Shared Zod schemas for API responses |
| `lib/api-client-react` | Typed React Query hooks and fetch layer |
| `lib/api-spec` | Optional OpenAPI source / codegen (see package scripts) |

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ (22+ recommended)
- [pnpm](https://pnpm.io/installation) 9+
- PostgreSQL 14+

## Setup

1. **Install dependencies** (from the repository root):

   ```bash
   pnpm install
   ```

2. **Environment** — create `.env` at the repo root (for example by copying `.env.example`) and edit values.

   At minimum set `DATABASE_URL` to your Postgres connection string. The API loads `.env` from the **process current working directory**; run API commands from the repo root (as below) so the root `.env` is picked up.

3. **Database schema** — apply tables to your database:

   ```bash
   pnpm --filter @workspace/db run push
   ```

## Local development

Use **two terminals**, both with the repo root as the current directory so `.env` is found.

**Terminal 1 — API** (defaults to port `3000`):

```bash
pnpm dev:api
```

**Terminal 2 — Web** (defaults to port `5173`, proxies `/api` to the API):

```bash
pnpm dev:web
```

Open `http://127.0.0.1:5173`. The Vite dev server proxies browser requests under `/api` to `VITE_API_PROXY_TARGET` (default `http://127.0.0.1:3000`).

Optional `.env` keys:

- `VITE_DEV_HOST=0.0.0.0` — bind Vite to all interfaces (e.g. LAN testing).
- `PORT` — overrides defaults: `3000` for the API when running `node dist/index.mjs`; `5173` for Vite when set in the environment for the web app.
- `BASE_PATH` — Vite `base` for subdirectory deploys (default `/`).

## Build

From the repository root:

```bash
pnpm run build
```

This runs TypeScript project references, then builds `apps/web` (static assets under `apps/web/dist/public`) and `apps/api` (`apps/api/dist/index.mjs`).

**Run the production API:**

```bash
pnpm --filter @workspace/api-server run start
```

Serve `apps/web/dist/public` with any static host and route `/api` to the API process, or use a reverse proxy. The API already enables CORS for separate origins.

## Regenerating the API client

If you change the OpenAPI contract and use `lib/api-spec`, follow the scripts in `lib/api-spec/package.json` to regenerate `lib/api-client-react/src/generated/*`.

## Scripts (root)

| Script | Description |
|--------|-------------|
| `pnpm dev:web` | Vite dev server for `apps/web` |
| `pnpm dev:api` | Build and start `apps/api` |
| `pnpm run build` | Typecheck + build all apps |
| `pnpm run typecheck` | Typecheck libs and apps |

## License

MIT (see root `package.json`).
