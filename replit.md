# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── bill-splitter/      # React + Vite Bill Splitter frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Application: Bill Splitter

A web app for splitting bills and expenses among up to 5 people.

### Features
- **Projects**: Create projects for events/trips (e.g., "Goa Trip", "Dinner Party")
- **Members**: Add up to 5 members per project
- **Expenses**: Track expenses with who paid and who shares the cost
- **Settlements**: Automatically calculates who owes whom in Indian Rupees (₹)

### Key routes
- `GET /api/projects` — list all projects
- `POST /api/projects` — create project
- `GET /api/projects/:id` — get project detail
- `DELETE /api/projects/:id` — delete project
- `POST /api/projects/:id/members` — add member (max 5)
- `DELETE /api/projects/:id/members/:memberId` — remove member
- `POST /api/projects/:id/expenses` — add expense
- `DELETE /api/projects/:id/expenses/:expenseId` — delete expense
- `GET /api/projects/:id/settlements` — get settlement summary

### DB Schema (lib/db/src/schema/)
- `projects` — id, name, description, createdAt
- `members` — id, projectId (FK), name, createdAt
- `expenses` — id, projectId (FK), description, amount, paidById (FK), createdAt
- `expense_splits` — id, expenseId (FK), memberId (FK)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`.

- **Always typecheck from the root** — run `pnpm run typecheck`
- Running codegen: `pnpm --filter @workspace/api-spec run codegen`
- DB migrations: `pnpm --filter @workspace/db run push`

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
