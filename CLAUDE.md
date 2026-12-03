# GraphX Hub — instructions for Claude Code

GraphX Hub is a personal app for Pavel (Steinbach, Manitoba; timezone America/Winnipeg).
It has three sections plus a dashboard:

- **Today** – dashboard pulling from the other three sections
- **Health** – Workout (routines + live logger), Food (calorie/macro log, barcode), Progress (charts), Crew (friends, leaderboards, badges — Phase 6 only)
- **Money** – Overview, Spending (transactions + budgets), Bills (credit card + subscriptions), Plan (budget split + forecast)
- **Studio** – Projects (pipeline), Ideas, Gear on mobile; Scripts and Shoot days are added as segments on desktop — for his video work (Graphx Production, GraphxDude, ReelIQ Media)

The build is driven by `BUILD_PLAN.md` (repo root). Mockup screenshots are in `docs/mockups/`.

### Mockup files

BUILD_PLAN.md refers to mockups by their real file names (e.g. `Health · Food.png`). Desktop mockups start with `Desktop · `.
There is no mockup for Money › Spending, Studio › Ideas/Gear, the routine editor, food search/scanner, or settings — follow the design system and ask if a layout is unclear.
Mockup numbers are sample data and are not always consistent with each other; never hard-code them.

## How to work (read every session)

1. When asked for "the next step", open `BUILD_PLAN.md`, find the first unchecked step (`- [ ]`), and work on that step only.
2. Start in plan mode: list the files you will create or change, schema changes, and how you will test. Wait for approval.
3. Build in small commits. After coding, run `pnpm typecheck` and `pnpm test` and fix failures before reporting.
4. Report back with: what changed, how to test it on the phone (exact screens and taps), and anything you were unsure about.
5. Steps marked **CHECKPOINT** need Pavel to test on his phone. Stop there and wait for "approved" before ticking the step.
6. When a step is approved, tick it in `BUILD_PLAN.md` (`- [x]`), add one line to the "Progress log" at the bottom of that file, and commit with a message like `feat(health): live workout logger (2.3)`.
7. Never start the next step in the same session unless asked. Never skip ahead to a later phase.
8. If a step is too big (more than ~10 files), propose splitting it into sub-steps in the plan file first.
9. When Pavel makes a decision (color, library, rule), record it in the "Decisions" section of this file.
10. Ask before adding a new dependency that isn't in the stack below, before deleting data, or before changing the database schema of a finished phase.

## Product rules

- **MOBILE FIRST.** Design and build every screen at 390 px wide first. Test with a 390×844 viewport. Desktop layouts come only in Phase 5.
- **No AI features for now** (no chat assistant, no photo food recognition). Leave room to add them later.
- Pavel uses an **Android phone** and installs the app as a **PWA**.
- The live workout logger must **work offline** (gym signal is bad).
- Units: pounds (lb), inches, kcal, grams, Canadian dollars. Dates/times in America/Winnipeg.
- Single user (Pavel only) through Phase 5: no signup, friends or social features. Phase 6 (Crew) adds invite-only multi-user and friends; until then the Crew segment is a placeholder. Scope **every** query by `userId` from day one so Phase 6 works.
- Money and Studio data are never shared with other users, even in Phase 6.

## Navigation (must match mockups)

- **Mobile:** bottom tab bar with 4 tabs — Today, Health, Money, Studio (icons + labels, 80 px tall).
  A floating round **+ button** (58 px, white, bottom-right above the tab bar) opens the **Quick add** bottom sheet on every tab screen.
- **Inside a section:** a pill **segmented control** directly under the header, 3–4 options on mobile:
  - Health: Workout · Food · Progress · Crew (Crew is a placeholder until Phase 6)
  - Money: Overview · Spending · Bills · Plan
  - Studio: Projects · Ideas · Gear
- **Header pattern:** small status line (13 px, grey, e.g. "Cut · week 9 · 198.4 lb"), then the section name (26 px, bold). The status line changes per subsection (e.g. Workout: "Arnold split · 2 of 6 this week", Food: "Wed, Dec 2 · 12-day streak"). An optional action button can sit right of the title (e.g. Crew "+ Add friend"; desktop "Log meal", "+ New project").
- **Active segment** is filled with the section color and uses its "text on it" color.
- **Full-screen flows** (live workout, barcode scanner, editors) hide the tab bar and use a top bar with a close/minimize button.
- **Desktop (Phase 5, ≥1024 px):** a 92 px left icon rail (app logo at the top, then Today, Health, Money, Studio; Quick add at the bottom; active item gets a tinted pill in the section color) replaces the tab bar; the segmented control shows all subsections.

## Design system

| Token | Value |
| --- | --- |
| Background | `#0E0F12` |
| Card | `#17181D`, border `1px #23252C`, radius 20 px (16 px small cards) |
| Raised / input | `#1F2127` |
| Text | `#F4F4F5` primary, `#D4D4D8` secondary, `#A1A1AA` muted, `#71717A` faint |
| Health | `#4ADE80` (text on it `#052E16`), tint `#13241A`, light `#86EFAC` |
| Money | `#60A5FA` (text on it `#0B1A2E`), tint `#1C2A40`, light `#93C5FD` |
| Studio | `#FB923C` (text on it `#2A1405`), tint `#2A1E14`, light `#FDBA74` |
| Warning / over budget | `#FB923C`; negative money `#FCA5A5`; positive `#86EFAC` |
| Macros | protein `#F87171`, carbs `#FDBA74`, fat `#60A5FA` (Food rings) |
| Money plan split | needs `#60A5FA`, wants `#FB923C`, save `#86EFAC` |
| Font | Inter (400/500/600/700) |
| Spacing | 18 px screen padding, 12 px gap between cards |

- Touch targets ≥ 44 px. Number fields use `inputMode="decimal"` or `"numeric"`.
- Progress rings are conic gradients; progress bars are 6–8 px tall with rounded ends.
- Icons: simple 2 px stroke line icons (lucide-react). No emoji in the UI.
- Text contrast ≥ 4.5:1. Note: faint `#71717A` is only ~4:1 on the background and ~3.7:1 on cards, so use it only for large text or decorative labels; use muted `#A1A1AA` for small readable text. Real `<button>`/`<a>`/`<label>` elements, `aria-label` on icon-only buttons.
- Every list has an empty state and a loading skeleton.

## Stack

- **Monorepo (pnpm workspaces):** `apps/web`, `apps/api`, `packages/shared`
- **Web:** React 18 + TypeScript + Vite, Tailwind CSS, React Router, TanStack Query, Recharts, lucide-react, vite-plugin-pwa, Dexie (IndexedDB) for offline, @zxing/browser for barcodes
- **API:** Node 22 + Express + TypeScript, Prisma, PostgreSQL 16, Zod (schemas in `packages/shared`), argon2, httpOnly session cookies
- **Food data:** Open Food Facts API, proxied and cached by our API (send a proper User-Agent)
- **Tests:** Vitest (unit), Supertest (API), Playwright with a mobile viewport (e2e)
- **Local:** Docker Compose for Postgres

## Data rules

- Money is stored as **integer cents**. Never floats for money.
- Weights stored as decimal lb; body measurements in inches.
- All tables have `id` (cuid), `userId` where user-owned, `createdAt`, `updatedAt`. Exceptions: pure join tables (e.g. `ProjectGear`, `GroupMember`, `Kudos`) may use a composite key; child rows (e.g. `RoutineExercise`, `WorkoutSet`) are scoped through their parent's `userId`. Shared library rows (`Exercise`, `Food`) have `userId = null`.
- Every API route except `/auth/*` and `GET /health` uses `requireAuth` and filters by `req.user.id`.
- Validate every request body with the shared Zod schema.

## Commands

- `docker compose up -d` — start Postgres
- `pnpm dev` — run web (port 5173, exposed on LAN) + api (port 4000)
- `pnpm test` / `pnpm typecheck` / `pnpm lint`
- `pnpm db:migrate` / `pnpm db:seed` / `pnpm db:studio`

## Decisions

- (Claude Code: add decisions here as Pavel makes them, with the date.)
- 2026-12-02 — Default git branch is `main`.
- 2026-12-02 — Node 22 (pinned in `.nvmrc` and `engines`). Step 1.1 stays one step. Extra deps approved: tsx, cors, dotenv, typescript-eslint, eslint-plugin-react-hooks, eslint-plugin-jsx-a11y, jsdom, @testing-library/react, Tailwind v4 via @tailwindcss/vite.
- 2026-12-02 — Focus on mobile. Desktop segment lists (Health Body/Trends/Program, Money Transactions/Budgets/Accounts/Income) are undecided; ask before step 5.3.
- 2026-12-02 — Weight chart is a 7-day-average line with raw dots on every screen, desktop included (ignore the desktop bar chart).
- 2026-12-02 — Weekly program is its own table (`RoutineSchedule`, one row per weekday, routine or rest) instead of `Routine.dayOfWeek`.
- 2026-12-02 — Quick add "One-tap repeats": food chips in step 2.7, expense chips in step 3.3.
- 2026-12-02 — Focus session copy ("Blocks distracting apps") left as in the mockup for now; revisit in step 4.6, since a PWA cannot block apps.
- 2026-12-02 — Diet phase ("Cut · week 9 of 17") and streak definition are deferred; don't build them until Pavel defines them.
- 2026-12-02 — Prisma 7 with the driver adapter (`@prisma/adapter-pg` + `pg`, approved extra deps); generated client in `apps/api/src/generated/prisma` (gitignored, made by `postinstall`). Note: npm's `latest` tag for `prisma` is an 8.0 RC, so keep all Prisma packages pinned to `^7`.
- 2026-12-02 — API tests run against a separate `graphx_hub_test` database (created + migrated by Vitest globalSetup), so `pnpm test` needs Docker running.
- 2026-12-02 — Docker Postgres is on host port **5433**, because a native Windows Postgres already listens on 5432 on Pavel's PC.
- 2026-12-02 — Mockup slips: the Money › Plan segments are missing "Plan", and the Quick add background says "Hey Pavel". Build Plan as the 4th segment and keep the "Today" title.
- 2026-12-02 — Step 1.3 split into 1.3a (auth API) and 1.3b (login screen + guard, CHECKPOINT).
- 2026-12-02 — Auth: no `express-rate-limit` / `cookie-parser`; login rate limit (in memory, resets on API restart) and cookie parsing are hand-rolled. Session cookie `gx_session`, 30-day sliding expiry; only a SHA-256 hash of the token is stored.
- 2026-12-02 — Web uses `react-router` (not `-dom`) pinned to `^7`, because v8 needs React 19 and the stack is React 18. TanStack Query v5.
- 2026-12-02 — Step 1.4 split into 1.4a (tokens + display components) and 1.4b (interactive components). `/dev/ui` exists only in dev builds (`import.meta.env.DEV`), behind login.
- 2026-12-02 — Status lines: Today shows only the date until streak is defined; section headers show no status line until real data exists.
- 2026-12-02 — Tab bar remembers the last-used segment per section for the session (in memory). Segment switches replace history; tab switches push. Quick add sheet is a history entry so Android back closes it. No Playwright yet (added when e2e is needed).
- 2026-12-02 — Deploy before the PWA step: order is D.1 → D.2 → 1.6 → D.3 → D.4, so 1.6 is tested on the real HTTPS URL. Hosting: API + Postgres on **Railway**, web on **Vercel**, domain **thegraphxdude.com** (same-site subdomains so the Lax session cookie works): web `hub.`, API `api.`. Domain registered at GoDaddy, but its nameservers are Vercel's, so DNS records are added in Vercel. Apex already serves another Vercel site; don't touch it.
- 2026-12-02 — Railway Postgres is **18** (local Docker stays 16); D.3 backups must use a pg_dump ≥ 18. Its public TCP proxy stays off except for one-off admin tasks, which need `sslmode=require&uselibpqcompat=true`.
- 2026-12-02 — Web build config lives in `apps/web/vercel.json` (Root Directory `apps/web`, Node 22, `ENABLE_EXPERIMENTAL_COREPACK=1`). `VITE_API_URL` is committed in `apps/web/.env.production` (not a secret). Vercel preview URLs (`*.vercel.app`) can't log in by design; only `hub.` is allowed by CORS.
- 2026-12-02 — D.3/D.4 done before 1.6 (Pavel's choice). Backups: Railway cron service `backup` (`ops/backup/`, pg_dump 18) → **Cloudflare R2** bucket `graphx-hub-backups`, 14-day lifecycle rule on the bucket.
