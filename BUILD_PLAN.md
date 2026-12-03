# GraphX Hub — Build Plan (for Claude Code)

Work through this file top to bottom, **one step per session**. Follow the rules in `CLAUDE.md`.
Each step has **Tasks** and **Done when** (acceptance checks). Steps marked **CHECKPOINT** need Pavel to test on his Android phone and reply "approved" before you tick them.

Mockups referenced below are in `docs/mockups/` (e.g. `Health · Workout (routines).png`). Match their layout, spacing and colors at 390 px.

---

## Phase 1 — Foundation

### - [x] 1.1 Monorepo scaffold
**Tasks**
- pnpm workspaces: `apps/web` (Vite React TS), `apps/api` (Express TS), `packages/shared` (TS, Zod).
- Tailwind in web; ESLint + Prettier; shared `tsconfig` base.
- `docker-compose.yml` with Postgres 16 and a named volume.
- Root scripts: `dev` (both apps in parallel), `test`, `typecheck`, `lint`.
- Vite dev server bound to `0.0.0.0` so the phone can open `http://<pc-ip>:5173`; API on 4000 with CORS for the web origin.
- `.env.example` for both apps; `.env` in `.gitignore`.

**Done when**
- `pnpm dev` starts both apps with no errors; `pnpm typecheck` and `pnpm test` pass (one sample test each).
- Print the LAN URL for the phone in the report.

### - [x] 1.2 Database + Prisma
**Tasks**
- Prisma in `apps/api`; `User` model (id, email unique, passwordHash, name, createdAt, updatedAt).
- First migration; seed script that creates Pavel's account from env vars `SEED_EMAIL` / `SEED_PASSWORD`.
- `GET /health` returns `{ ok: true, db: true }` after a DB query.
- Root scripts `db:migrate`, `db:seed`, `db:studio`.

**Done when**
- Fresh clone + `docker compose up -d` + `pnpm db:migrate` + `pnpm db:seed` works; `/health` ok; test covers `/health`.

### 1.3 Auth (split into 1.3a + 1.3b on 2026-12-02)

### - [x] 1.3a Auth API
**Tasks**
- `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`; argon2 hashes; httpOnly, Secure (in prod), SameSite=Lax session cookie; sessions table in Prisma.
- `requireAuth` middleware; rate-limit login (5/min/IP).
- Tests: login success/failure, protected route without cookie → 401.

**Done when**
- `pnpm typecheck` and `pnpm test` pass; the auth tests cover login, logout, `/auth/me`, rate limit and expired sessions.

### - [x] 1.3b Login screen + auth guard — CHECKPOINT
**Tasks**
- Web: login screen at 390 px in the dark theme; redirect to `/today` after login; auth guard on all app routes; remember session.

**Done when**
- Pavel can log in on his phone, close the tab, reopen, and still be logged in.

### 1.4 Design tokens + UI kit (split into 1.4a + 1.4b on 2026-12-02)

### - [x] 1.4a Tokens + display components
**Tasks**
- Tailwind theme from the CLAUDE.md design system (colors, radii, Inter font).
- Components in `apps/web/src/ui/`: `Card`, `SectionHeader` (status line + title), `ProgressBar`, `Ring` (conic, size + percent + center slot), `Chip`, `EmptyState`, `Skeleton`.
- `/dev/ui` route (dev builds only) showing every component in each section color.

**Done when**
- `/dev/ui` renders these components at 390 px; typed; no a11y lint errors.

### - [x] 1.4b Interactive components
**Tasks**
- Components in `apps/web/src/ui/`: `SegmentedControl` (accent color prop), `Button` (primary/secondary/ghost, accent prop), `NumberInput` (numeric keypad), `BottomSheet`; add them to `/dev/ui`.

**Done when**
- `/dev/ui` renders all components at 390 px; components are typed and have no a11y lint errors.

### - [x] 1.5 App shell + navigation — CHECKPOINT
**Tasks**
- Layout with bottom tab bar (Today, Health, Money, Studio) using lucide icons; active tab uses the section color (Today uses white).
- Routes: `/today`, `/health/{workout|food|progress|crew}`, `/money/{overview|spending|bills|plan}`, `/studio/{projects|ideas|gear}`.
- `SectionHeader` + `SegmentedControl` on each section, switching subroutes.
- Floating + button on every tab screen opens a `BottomSheet` "Quick add" with tiles: Scan barcode, Food database, Saved foods, Log exercise (Health), Add expense (Money), New idea (Studio). Tiles route to placeholder screens for now.
- Placeholder content per screen ("Coming in step X.Y").
- Match `Today (home).png` and `Quick add (+ button).png` for the chrome.

**Done when**
- Every tab, every segmented option, and the Quick add sheet work by tapping on the phone; Android back button behaves sensibly (closes sheet, then navigates back).

### - [ ] 1.6 PWA — CHECKPOINT
**Tasks**
- vite-plugin-pwa: manifest (name "GraphX Hub", short_name "GraphX", theme/background `#0E0F12`, standalone, icons 192/512 + maskable), app shell caching, update prompt.
- Manifest shortcuts: Log meal, Start workout, Add expense, New idea (deep links into Quick add actions).

**Done when**
- Chrome on Android offers Install; the installed app opens full screen; long-pressing the icon shows the 4 shortcuts.
- Note: PWA install needs HTTPS — either test on the deployed URL (step D.1/D.2) or via `chrome://inspect` port forwarding; explain the option you chose in the report.

---

## Phase 2 — Health

### Data model (Prisma)
```text
Exercise        id, userId?, name, muscleGroup, equipment, isCustom
Routine         id, userId, name, order, notes
RoutineSchedule id, userId, dayOfWeek (0=Mon … 6=Sun), routineId?, label?   // unique (userId, dayOfWeek); routineId null = rest day, label e.g. "Rest + 10k steps"
RoutineExercise id, routineId, exerciseId, order, targetSets, targetRepsLow, targetRepsHigh, restSec
Workout         id, userId, routineId?, startedAt, endedAt?, notes, clientId (uuid from device, unique)
WorkoutSet      id, workoutId, exerciseId, order, weightLb, reps, done, isPR, clientId (unique)
Food            id, userId?, name, brand?, barcode? (index), kcalPer100g, proteinPer100g, carbsPer100g, fatPer100g, servingG?, source (off|custom)
SavedMeal       id, userId, name, items Json  // [{ foodId, grams }]
FoodLog         id, userId, date (local date), meal (breakfast|lunch|dinner|snack), foodId, grams, kcal, proteinG, carbsG, fatG
Goal            id, userId, kcal, proteinG, carbsG, fatG, steps, targetWeightLb, effectiveFrom
BodyLog         id, userId, date, weightLb?, waistIn?, steps?, photoKey?
```

### - [ ] 2.1 Health schema + exercise library
**Tasks**
- Add the models above; migrate; Zod schemas in `packages/shared`.
- Seed ~80 common exercises (name, muscle group, equipment).
- Seed Pavel's Arnold split as 3 routines: Chest & Back, Shoulders & Arms, Legs, each with 6–7 exercises and targets (e.g. bench 4×5–6, incline DB press 3×8–10, weighted pull-ups 4×6–8, barbell row 4×8, cable fly 3×12, lat pulldown 3×10, pullovers 3×12; similar for the other two).
- Seed RoutineSchedule (weekly program): Mon Shoulders & Arms, Tue Legs, Wed Chest & Back, Thu Shoulders & Arms, Fri Legs, Sat Chest & Back, Sun rest ("Rest + 10k steps").
- Seed Goal: 2,350 kcal, 190 g protein, 230 g carbs, 70 g fat, 8,000 steps, target weight 185 lb.
- CRUD endpoints: routines (+ exercises within), exercises (custom), weekly schedule, goals. Tests for each.

**Done when**
- Tests pass; `GET /routines` returns the 3 seeded routines with exercises in order.

### - [ ] 2.2 Workout tab (routines) — CHECKPOINT
**Tasks**
- `/health/workout` per `Health · Workout (routines).png`: "Empty workout" and "+ New routine" buttons; "Today" card (routine from RoutineSchedule for today's weekday; on a rest day show the rest label and the next scheduled routine) with first 3 exercises + "last: 185 × 6" + Start; list of other routines with last-done date and Start.
- Weekly schedule editor: pick a routine or rest for each weekday.
- Routine editor: rename, add exercise (searchable picker), reorder (drag handle or up/down), remove, edit targets and rest time.

**Done when**
- Pavel edits a routine on the phone and the change persists after reload.

### - [ ] 2.3 Live workout logger — CHECKPOINT (most important screen)
**Tasks**
- Full-screen route `/health/workout/live` per `Health · Live workout logger.png`, tab bar hidden.
- Top bar: minimize (keeps workout running, shows a "Workout in progress" pill above the tab bar), count-up timer, Finish.
- Per exercise: header with name + menu (replace, remove, notes); grid SET · PREV · LBS · REPS · ✓. PREV = same set index from the last completed workout containing that exercise. LBS/REPS prefill from PREV.
- Tap ✓ marks done (row tints green) and starts the rest timer (exercise's restSec, default 90 s) shown as a banner with −15/+15/Skip; vibrate when done (navigator.vibrate).
- "+ Add set" copies the last set; "+ Add exercise" opens the picker.
- Finish: summary sheet (duration, total volume, sets, PRs), detect PRs by estimated 1RM (Epley: w × (1 + reps/30)) vs history.
- Keep the screen awake during a workout (Wake Lock API where supported).

**Done when**
- Pavel logs a full real gym session with no friction; inputs open number keypads; all tap targets ≥ 44 px.

### - [ ] 2.4 Offline workouts — CHECKPOINT
**Tasks**
- Dexie DB mirrors the in-progress workout; every change writes locally first.
- Sync queue posts to the API when online (idempotent via `clientId`); retry with backoff.
- In-progress workout survives app close/restart.
- Small status text in the top bar: "Saved on phone" / "Synced".

**Done when**
- Airplane mode during a workout loses nothing; turning it off syncs everything once (no duplicates).

### - [ ] 2.5 Workout history
**Tasks**
- History list (date, routine, duration, volume, PR count); detail view with all sets; delete/edit a past workout.
- Per-exercise history screen (all sets over time) reachable from the logger's exercise menu.

**Done when**
- History matches what was logged; PREV values in the logger come from this data.

### - [ ] 2.6 Food — daily view — CHECKPOINT
**Tasks**
- `/health/food` per `Health · Food.png`: 7-day strip (ring per day: green if within ±10% of kcal goal, orange if outside, grey future; tap a day to view it), calories-left card with ring and "eaten · goal", protein/carbs/fat-left cards with rings, meals grouped by breakfast/lunch/dinner/snack with kcal and macros; swipe or menu to edit/delete an entry.
- Goals settings screen.

**Done when**
- Totals equal the sum of entries; switching days works; empty day shows an empty state.

### - [ ] 2.7 Food search, barcode, saved foods — CHECKPOINT
**Tasks**
- API: `GET /foods/search?q=` and `GET /foods/barcode/:code` proxy Open Food Facts, normalize to per-100 g, cache in `Food`; custom food create.
- Web: search screen with recent + frequent foods first; barcode scanner (full screen, @zxing/browser, rear camera, torch toggle if supported); portion picker (grams or servings) with live kcal/macros; meal selector defaulting by time of day.
- Saved foods: save a meal from today's entries; log a saved meal in one tap.
- Wire Quick add tiles: Scan barcode, Food database, Saved foods.
- Quick add "One-tap repeats" row (see `Quick add (+ button).png`): chips for the top saved meals / most frequent foods (name · kcal); one tap logs it to the meal for the current time of day and shows an undo toast.

**Done when**
- Scanning a packaged item and logging it takes under 10 seconds; unknown barcodes offer "create custom food" with the barcode prefilled.

### - [ ] 2.8 Body log + steps
**Tasks**
- Quick log for weight, waist, steps (manual); progress photo upload (local disk in dev, S3-compatible in prod via an abstraction).
- Show today's weight/steps on the Food screen header status line.

**Done when**
- Entries appear immediately and feed step 2.9.

### - [ ] 2.9 Progress screen — CHECKPOINT
**Tasks**
- `/health/progress` per `Health · Progress (full scroll).png` with Recharts: range chips (1M/3M/6M/1Y/All); weight 7-day moving average line + raw dots + dashed goal line; strength list (bench, row, squat, pull-up by default, editable) with best set, est. 1RM, sparkline, change over range, PR tag; 12-week consistency grid (workout / steps-only ≥ 8k / rest); waist trend and photo comparison (pick two dates side by side).

**Done when**
- Charts are readable at 390 px and update when the range changes.

### - [ ] 2.10 Health polish — CHECKPOINT
**Tasks**
- Compare every Health screen with its mockup at 390 px and fix differences.
- Empty states, skeletons, error toasts, pull-to-refresh where useful.
- Playwright (mobile viewport): log a workout end-to-end; log a meal via search.
- Performance: Lighthouse mobile ≥ 90 on `/health/food`.

**Done when**
- Tests pass and Pavel approves Health for daily use.

---

## Phase 3 — Money

### Data model (all money in integer cents)
```text
Account      id, userId, name, type (chequing|savings|tfsa|credit|cash), balanceCents, creditLimitCents?, dueDay?, last4?, archived
Category     id, userId, name, group (needs|wants|savings|income), color, icon
Transaction  id, userId, accountId, date, merchant, amountCents (+in / -out), categoryId?, note?, importHash? (unique per account)
Budget       id, userId, categoryId, month (YYYY-MM), limitCents
Bill         id, userId, name, amountCents, frequency (weekly|monthly|yearly), nextDue, accountId?, isSubscription, autopay, lastUsedAt?
SavingsGoal  id, userId, name, targetCents, savedCents, accountId?
CategoryRule id, userId, matchText, categoryId
CsvMapping   id, userId, accountId, mapping Json
```

### - [ ] 3.1 Money schema + accounts
**Tasks**: models + migration + Zod; default categories (Food & groceries, Eating out, Gas & car, Camera gear, Gym & supplements, Fun, Bills, Income: Co-op, ReelIQ, Graphx gigs); CRUD endpoints + tests; Accounts screen (list, add, edit, archive). Balance = opening balance + transactions.
**Done when**: account balances compute correctly in tests (to the cent).

### - [ ] 3.2 Money › Overview — CHECKPOINT
**Tasks**: per `Money overview (full scroll).png`: net worth with each account; month in/out/saved %; income by source chips; 6-month cash flow bars (in vs out); credit card card (balance, limit, usage %, due date, "aim under 30%"); upcoming bills (next 14 days); budgets summary; savings goals; 3 recent transactions; month picker in the status line.
**Done when**: numbers match the underlying data; screen matches the mockup at 390 px.

### - [ ] 3.3 Fast Add expense — CHECKPOINT
**Tasks**: Quick add › Add expense: big amount keypad, category chips sorted by frequency, account defaults to last used, optional merchant/note, income toggle; works offline (Dexie queue like 2.4). Add frequent expenses (merchant · amount, e.g. "Gas · $60") to the Quick add "One-tap repeats" row from 2.7.
**Done when**: logging a $5 coffee takes ≤ 3 taps after opening the sheet.

### - [ ] 3.4 Bank CSV import — CHECKPOINT
**Tasks**: upload CSV → choose account → map columns (date, description, amount or debit/credit) → remember mapping per account → preview with detected duplicates (importHash = date+amount+description) → import. Auto-categorize via CategoryRule; when Pavel re-categorizes a merchant, offer "always categorize X as Y".
**Done when**: importing the same file twice creates no duplicates; a real monthly export imports correctly.

### - [ ] 3.5 Money › Spending — CHECKPOINT
**Tasks**: transactions list grouped by day with search and filters (account, category, month); edit/delete; monthly budgets per category with progress bars (orange when over), copy last month's budgets.
**Done when**: budget totals equal the filtered transactions.

### - [ ] 3.6 Money › Bills — CHECKPOINT
**Tasks**: per `Money · Bills & credit card.png`: credit card (balance, statement, minimum, due, usage); subscriptions with monthly + yearly totals and "not used in 45 days" flag (manual lastUsedAt); recurring bills; auto-advance nextDue after paid; Web Push reminder 3 days before due (VAPID keys, opt-in in Settings).
**Done when**: a test bill due in 3 days sends a push notification to the phone.

### - [ ] 3.7 Money › Plan
**Tasks**: per `Money · Plan & cash flow.png`: needs/wants/save split (default 50/20/30, editable) of this month's income with spent vs planned; end-of-month chequing forecast = balance + expected income (recurring income entries) − bills due − card payment.
**Done when**: forecast math covered by unit tests.

### - [ ] 3.8 Money polish — CHECKPOINT
**Tasks**: mockup comparison at 390 px, empty states, Playwright tests (add expense, import CSV), cents-accuracy tests.
**Done when**: Pavel approves Money.

---

## Phase 4 — Studio

### Data model
```text
Project      id, userId, title, brand (graphx|graphxdude|reeliq|client), stage (idea|prepro|shoot|edit|released), shootDate?, dueDate?, folderName?, releasedUrl?, notes?
Idea         id, userId, text, tags String[], projectId?, createdAt
Script       id, projectId, content Json, version, updatedAt
MoodItem     id, projectId, imageKey, label?, order
Shot         id, projectId, code, description, size, movement, lens?, location?, status (todo|planned|shot), order
GearItem     id, userId, name, category
ProjectGear  projectId, gearItemId, packed
FocusSession id, userId, projectId?, startedAt, minutes
```

### - [ ] 4.1 Studio schema + Projects — CHECKPOINT
**Tasks**: models + endpoints + tests; `/studio/projects` per `Studio tab.png`: stage counts row, active project card with checklist (script / mood board / shot list / gear progress), other projects list, change stage from a menu, project detail screen.
**Done when**: create → move through stages → release works on the phone.

### - [ ] 4.2 Idea inbox
**Tasks**: `/studio/ideas`: fast capture from Quick add (text; voice via Web Speech API where supported), tags, search, "Turn into project".
**Done when**: an idea becomes a project in one tap with its text as notes.

### - [ ] 4.3 New project template
**Tasks**: new project auto-creates an empty script, default shot rows, standard gear checklist, and folder name `YYYY-MM Title`; "Copy folder setup" button copies a PowerShell command that creates `Footage, Audio, Exports, Project Files, Assets` under that name.
**Done when**: the copied command works when pasted into PowerShell on Pavel's PC.

### - [ ] 4.4 Script editor — CHECKPOINT
**Tasks**: phone-friendly block editor (scene heading, action, character, dialogue, parenthetical, transition) with autosave and a screenplay-format read view; version history (last 10).
**Done when**: Pavel writes a one-page script on the phone comfortably.

### - [ ] 4.5 Mood board + shot list — CHECKPOINT
**Tasks**: mood board (upload, label, reorder, full-screen view); shot list (code, description, size, movement, lens, location, status) with quick status taps and a "Shoot day" view grouped by location.
**Done when**: a shot list can be used on set from the phone.

### - [ ] 4.6 Gear + focus sessions
**Tasks**: `/studio/gear` (gear list + per-project packed checklist); focus timer (25/45/60 min, full-screen, keeps screen awake, logs minutes to the project). Note: a PWA can't block other apps — show a distraction-free timer instead.
**Done when**: focus minutes show on the project card.

### - [ ] 4.7 Studio polish — CHECKPOINT
**Tasks**: mockup comparison, empty states, Playwright test (idea → project → shot list).

---

## Phase 5 — Today + desktop

### - [ ] 5.1 Today (mobile) — CHECKPOINT
**Tasks**: per `Today (home).png` with real data: status line (date · streak), Health card (calories-left ring, protein, steps, today's workout + Start), Money card (spent this week vs budget), Studio card (active projects); cards link to their sections.

### - [ ] 5.2 Today's plan + week grid
**Tasks**: auto checklist (scheduled workout, meals to log, step goal, bills due today/tomorrow, project due dates) plus manual items; 7-day grid rows: Workout, Calories, Budget, Creating (green hit / orange missed / grey upcoming); recent activity list.

### - [ ] 5.3 Desktop shell — CHECKPOINT
**Tasks**: at ≥ 1024 px replace the tab bar with the 92 px icon rail (Today, Health, Money, Studio; Quick add + at the bottom); segmented control shows all subsections (**open question — confirm the desktop segment list with Pavel before starting this step**; mockups show Health: Workout, Food, Body, Trends, Program; Money: Overview, Transactions, Budgets, Accounts, Income, Bills, Plan; Studio: Projects, Ideas, Scripts, Shoot days, Gear). Mobile layout must not change — add Playwright screenshots at 390 px to prove it.

### - [ ] 5.4 Desktop pages — CHECKPOINT
**Tasks**: multi-column layouts per `Desktop · Today.png`, `Desktop · Health.png`, `Desktop · Money overview.png`, `Desktop · Studio.png`: Today (3 summary cards, plan, week grid, activity), Health (KPI row, workout table, food by meal, weight chart as a line with dots like mobile — not the bars in the mockup, weekly program), Money (KPI row, 12-month cash flow, accounts, budgets, card + bills, plan + goals, transactions table with filters), Studio (kanban by stage, project detail with script, mood board, gear, shot list table). Reuse mobile components.

### - [ ] 5.5 PWA + settings polish
**Tasks**: Lighthouse mobile ≥ 90 across main screens, offline fallback page, update prompt, notification settings, data export (CSV/JSON per section), account settings.

---

## Phase 6 — Crew (multi-user)

### Data model
```text
Friendship   id, requesterId, addresseeId, status (pending|accepted|blocked)
Group        id, name, ownerId, inviteCode
GroupMember  groupId, userId, role (owner|member)
Challenge    id, groupId, name, metric (steps|workouts|kcal_hit), dailyTarget, startDate, endDate
XpEvent      id, userId, type (workout|kcal_hit|steps|pr|streak), xp, refId (unique per type), date
Badge        id, key, name, description, rule Json
UserBadge    userId, badgeId, earnedAt
LeagueWeek   userId, weekStart, tier (bronze|silver|gold|platinum), xp, rank
Activity     id, userId, type, payload Json, visibility (friends|group|private), createdAt
Kudos        activityId, userId
Privacy      userId, shareWorkouts, sharePRs, shareSteps, shareWeight (default false)
```

### - [ ] 6.1 Multi-user safety — CHECKPOINT
**Tasks**: invite-only signup (invite codes), profile (name, initials, color), privacy settings; audit every route for `userId` scoping; add tests proving user A cannot read or modify any of user B's Health, Money or Studio data. Money and Studio are never shareable.
**Done when**: isolation tests pass for every resource.

### - [ ] 6.2 Friends + groups
**Tasks**: friend requests by username or invite link; groups with invite codes; member lists; leave/remove.

### - [ ] 6.3 XP, levels, badges
**Tasks**: server-side XP from events (workout +50, kcal goal hit +30, 8k steps +20, PR +100, streak bonus), idempotent via refId; level curve; badge rules (7-day streak, first PR, 50 workouts, …).

### - [ ] 6.4 Leaderboards + leagues
**Tasks**: weekly XP leaderboard (friends / group); scheduled job Sunday 23:59 America/Winnipeg: rank, move top 3 up a tier, bottom 2 down.

### - [ ] 6.5 Crew screen — CHECKPOINT
**Tasks**: `/health/crew` per `Health · Crew (friends, groups, ranks).png`: level card with XP bar and XP rules, leaderboard with Friends/Group toggle, group challenge with daily progress strip, badges grid, activity feed with kudos (respecting privacy).

---

## Deployment (do after 1.5; required before Phase 2 is approved)

### - [x] D.1 API + database (Railway or Render)
**Tasks**: Dockerfile for `apps/api`; start runs `prisma migrate deploy`; health check `/health`; env vars documented in `docs/deploy.md` (DATABASE_URL, SESSION_SECRET, WEB_ORIGIN, OFF_USER_AGENT, STORAGE_*, VAPID_*). Write click-by-click steps for Pavel.

### - [x] D.2 Web (Cloudflare Pages or Vercel)
**Tasks**: build config, `VITE_API_URL`, SPA fallback; cookies + CORS correct across domains (prefer same-site subdomains, e.g. `hub.` and `api.` on one domain).

### - [ ] D.3 Backups
**Tasks**: nightly `pg_dump` to S3-compatible storage, keep 14 days; documented and tested restore.

### - [ ] D.4 CI/CD
**Tasks**: GitHub Actions: on push to `main` run lint, typecheck, tests; deploy only if green.

---

## Progress log
<!-- Claude Code: add one line per approved step: YYYY-MM-DD — step — short note -->
2026-12-02 — 1.1 — pnpm monorepo (web/api/shared), Postgres 16 in Docker, lint/typecheck/tests green; API allows LAN origins in dev for the phone.
2026-12-02 — 1.2 — Prisma 7 + User model, init migration, seed from env, /health checks the database; tests use a separate graphx_hub_test DB.
2026-12-02 — 1.3a — Session table, /auth/login|logout|me, requireAuth, in-memory login rate limit (5/min/IP); 30-day sliding session cookie.
2026-12-02 — 1.3b — Login screen, auth guard (redirect + offline retry), Today placeholder with logout; tested on Pavel's phone, session survives closing the tab.
2026-12-02 — 1.4a — Tailwind theme tokens, Inter, Card/SectionHeader/ProgressBar/Ring/Chip/EmptyState/Skeleton, dev-only /dev/ui gallery.
2026-12-02 — 1.4b — SegmentedControl, Button, NumberInput, BottomSheet (focus trap, Escape, backdrop) added to /dev/ui.
2026-12-02 — 1.5 — App shell: tab bar, section segments (remembered per session), Quick add sheet + tile placeholders; Android back closes the sheet first; tested on Pavel's phone.
2026-12-02 — D.1 — API + Postgres 18 on Railway at https://api.thegraphxdude.com (Dockerfile, migrate on start, /health check); trust proxy for the login rate limit; Pavel's account seeded.
2026-12-02 — D.2 — Web on Vercel at https://hub.thegraphxdude.com (vercel.json SPA fallback + caching, committed .env.production, build fails without VITE_API_URL); live account re-seeded (first seed had hit local DB); login tested on Pavel's phone.
