# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Next.js version warning

This project uses **Next.js 16.2.4 with React 19.2**. APIs and conventions differ from older Next.js versions you may have seen. Before writing or modifying anything that touches Next routing, server actions, caching (`revalidatePath`, `cache`), `next/font`, or config — read the relevant page in `node_modules/next/dist/docs/` first. Do not assume Next 13/14/15 behavior carries over.

## Commands

- `npm run dev` — start dev server (http://localhost:3000)
- `npm run build` — production build (also runs `next` typegen into `.next/types`)
- `npm run start` — serve the production build
- `npm run lint` — ESLint (flat config, `eslint-config-next`)
- `npx prisma migrate dev --name <name>` — create + apply a SQLite migration
- `npx prisma migrate deploy` — apply pending migrations
- `npx prisma generate` — regenerate the Prisma client (output goes to the default `@prisma/client`)
- `npx prisma studio` — DB browser

There is no test runner configured. Type-checking happens via `next build` (no separate `tsc` script).

## Environment

- `DATABASE_URL` — set in `.env` to `file:./dev.db` (SQLite). Prisma's `.env` note says env vars are not auto-loaded; if running scripts outside `next`/Prisma CLI, load with `dotenv` or `tsx --env-file`.
- `STOCK_API_KEY` — Alpha Vantage key, expected in `.env.local`. Without it, `fetchQuote` throws `AlphaVantageError`; portfolio price refresh will fail loudly rather than silently returning 0.

## Architecture

WealthFlow is a **local-first single-user finance tracker**. There is no auth, no multi-tenancy, and the database is a local SQLite file (`prisma/dev.db`). All mutations go through Next.js **server actions**, not API routes.

### Data flow

1. **Pages** (`src/app/{dashboard,expenses,portfolio}/page.tsx`) are server components that read directly from Prisma via `src/lib/db.ts` (singleton client, cached on `globalThis` in dev to survive HMR).
2. **Server actions** in `src/app/actions/{expenses,income,stocks,settings}.ts` accept `FormData`, validate with **Zod**, write through Prisma, then call `revalidatePath` for every page that displays the mutated data. When adding a new action that touches a model, audit which pages render it and revalidate all of them — there is no global cache invalidation.
3. **Client components** (dialogs, forms, charts) live in `src/components/` and call server actions directly. UI primitives (`button`, `dialog`, `card`, `select`, `input`, `table`) are local shadcn-style components in `src/components/ui/`, composed with `cn()` from `src/lib/cn.ts` (clsx + tailwind-merge) and `class-variance-authority`.

### Domain model (`prisma/schema.prisma`)

Four models, all keyed by uuid except `Setting` (key/value):
- `Expense` — `category` and `type` are stored as plain strings. The allowed values are the source of truth in `src/lib/categories.ts` (`EXPENSE_CATEGORIES`, `EXPENSE_TYPES`) and enforced via Zod enums in the server action. **If you add a category, update `categories.ts` (including `CATEGORY_LABELS` and `CATEGORY_COLORS`) — the pie chart and forms read from there.**
- `Income`, `StockHolding` (unique on `ticker`, stores `lastPrice` + `updatedAt` from Alpha Vantage), `Setting` (e.g. cash balance).

### External integration

`src/lib/alphaVantage.ts` wraps Alpha Vantage `GLOBAL_QUOTE`. It distinguishes rate-limit (`Note`), info (`Information`), and bad-ticker (`Error Message`) responses and throws `AlphaVantageError` for each. Stock actions are expected to surface these errors to the UI via `sonner` toasts rather than swallow them.

### Styling / theming

Tailwind v4 (PostCSS plugin only — no `tailwind.config`). Dark mode via `next-themes` in `src/components/theme-provider.tsx`; the root layout sets `suppressHydrationWarning` because the theme class is applied client-side.

### Path alias

`@/*` → `src/*` (see `tsconfig.json`).
