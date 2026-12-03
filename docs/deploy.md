# Deploying GraphX Hub

| Part | Where | URL |
| --- | --- | --- |
| API + Postgres | Railway | `https://api.thegraphxdude.com` |
| Web app (PWA) | Vercel (step D.2) | `https://hub.thegraphxdude.com` |
| DNS for thegraphxdude.com | **Vercel** (the domain is registered at GoDaddy, but its nameservers are `ns1/ns2.vercel-dns.com`) | |

Both apps live on subdomains of one domain, so the browser treats them as the same site and the
`SameSite=Lax` session cookie set by the API is sent with the web app's requests.

> Do not change the nameservers at GoDaddy. All DNS records are added in Vercel.

---

## API environment variables (Railway › api service › Variables)

| Variable | Value | Notes |
| --- | --- | --- |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` | Railway reference to the Postgres service (private network). |
| `NODE_ENV` | `production` | Secure cookies, trusts Railway's proxy for client IPs, requires `WEB_ORIGIN`. |
| `WEB_ORIGIN` | `https://hub.thegraphxdude.com` | Comma-separated if more than one. The API refuses to start without it in production. |
| `PORT` | *(set by Railway)* | Don't add it yourself. |

Not needed now:

| Variable | When |
| --- | --- |
| `SESSION_SECRET` | Not used. Sessions are random tokens and only their SHA-256 hash is stored, so nothing is signed. |
| `OFF_USER_AGENT` | Step 2.7 (Open Food Facts proxy). |
| `STORAGE_*` | Step D.3 (backups) and progress photos. |
| `VAPID_*` | Push notifications (later phase). |

`SEED_EMAIL` / `SEED_PASSWORD` are **not** set on Railway. The seed runs once from your PC (step 5).

---

## D.1 — API + database on Railway (click by click)

Repo settings Railway reads: `railway.json` (repo root) and `apps/api/Dockerfile`.
On every start the container runs `prisma migrate deploy` and then the API. Railway waits for `GET /health` to answer before switching traffic to the new version.

### 1. Account
1. Go to **railway.com** › **Login** › **Continue with GitHub** (the `thegraphxdude` account).
2. Choose the **Hobby** plan (about US$5/month, includes $5 of usage).

### 2. Project + API service
1. **New Project** › **Deploy from GitHub repo**.
2. If asked, **Configure GitHub App** and allow access to `thegraphxdude/graphx-hub`.
   The repo is private: if Railway says it "can't find this repository", open
   **github.com/settings/installations** › **Railway** › **Configure** › **Repository access** › add
   **graphx-hub** › **Save**, then start **Deploy from GitHub repo** again and pick it from the list.
3. Pick **graphx-hub**. Railway creates a service and starts a build. It will fail until the variables are set, which is expected.
4. Click the service › **Settings** › rename it to **api**.
5. Still in **Settings**, check **Source › Branch** is `main`, and **Config-as-code** shows `railway.json`.

### 3. Postgres
1. On the project canvas: **+ Create** › **Database** › **PostgreSQL**.
2. Rename it to **Postgres** if Railway named it differently (the variable reference below uses this name).
3. Note the Postgres version it shows (needed for backups in D.3).

### 4. Variables + first deploy
1. Click **api** › **Variables** › **+ New Variable**, and add the three from the table above:
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}` (Railway autocompletes it)
   - `NODE_ENV` = `production`
   - `WEB_ORIGIN` = `https://hub.thegraphxdude.com`
2. Click **Deploy** (or **Apply changes**) in the banner.
3. **Deployments** › open the newest one › **Deploy Logs** should show
   `All migrations have been successfully applied.` and then `API listening on http://localhost:<port>`.
   Note that port number.

### 5. Custom domain `api.thegraphxdude.com`
1. **api** › **Settings** › **Networking** › **Public Networking** › **+ Custom Domain**.
2. Enter `api.thegraphxdude.com` (**api**, not `hub`, which is the web app in D.2). Port: **8080** (the `PORT`
   Railway gives the service; the deploy log line `API listening on http://localhost:8080` confirms it).
3. Railway shows DNS records to add: a **CNAME** (`api` → something like `xxxx.up.railway.app`) and possibly a **TXT** record for verification. Keep that tab open.
4. In a new tab: **vercel.com** › your account › **Domains** › **thegraphxdude.com** (or **Settings › Domains**, then the domain) › **DNS Records**.
5. Add each record Railway showed:
   - **Name** `api`, **Type** `CNAME`, **Value** the Railway target, TTL default › **Add**.
   - If there is a TXT record: **Name** as Railway shows it (without `.thegraphxdude.com`), **Type** `TXT`, **Value** as shown › **Add**.
6. Back in Railway, wait until the domain shows a green check (usually a few minutes; HTTPS certificate is automatic).

### 6. Create your account (once, from your PC)
1. The database is private by default. Turn public access on for a moment:
   **Postgres** › **Settings** › **Networking** › **TCP Proxy** (port 5432).
2. **Postgres** › **Variables** › copy **`DATABASE_PUBLIC_URL`** (contains `proxy.rlwy.net`; the plain
   `DATABASE_URL` with `railway.internal` only works inside Railway).
3. In PowerShell at the repo root (use a strong password, different from your local dev one). Railway's
   Postgres only accepts encrypted connections, so add `?sslmode=require&uselibpqcompat=true` to the URL:
   ```powershell
   $env:DATABASE_URL = '<DATABASE_PUBLIC_URL>?sslmode=require&uselibpqcompat=true'
   $env:SEED_EMAIL = '<your login email>'
   $env:SEED_PASSWORD = '<strong password>'
   pnpm db:seed
   Remove-Item Env:DATABASE_URL, Env:SEED_EMAIL, Env:SEED_PASSWORD
   ```
   Use **single quotes**: inside double quotes PowerShell changes `$` and backticks, so a password
   like `Pa$$word` would be saved as something else. If your password contains a single quote, type it twice (`''`).
   It prints `Seeded user ... in the database at xxxx.proxy.rlwy.net:NNNNN`. If it says `localhost:5433`, it
   seeded your local Docker database instead: check the URL and run it again. Environment variables you set in the shell win over `apps/api/.env`.
   Re-running it later resets the password.
4. Close the PowerShell window afterwards, so the URL and password are gone from the session.
5. Turn public access off again: **Postgres** › **Settings** › **Networking** › delete the TCP Proxy.
   The API uses Railway's private network and doesn't need it.

Never paste database URLs or passwords into chats or tickets. If one leaks, regenerate the Postgres
password in Railway and redeploy the API.

### 7. Check
- Open **https://api.thegraphxdude.com/health** and it should show `{"ok":true,"db":true}`.
- Railway › **api** › **Deployments**: the newest deployment is **Active**.

D.1 is done when both checks pass. The login itself is tested in D.2, once the web app is on `hub.thegraphxdude.com`.

---

## D.2 — Web app on Vercel (click by click)

Repo settings Vercel reads: `apps/web/vercel.json` (install/build commands, SPA fallback, cache headers)
and `apps/web/.env.production` (`VITE_API_URL=https://api.thegraphxdude.com`, committed: it isn't a
secret, it ends up in the app's JavaScript anyway). A production build stops with an error if
`VITE_API_URL` is missing, so a broken app is never deployed.

You don't need to add any variables in Vercel except `ENABLE_EXPERIMENTAL_COREPACK` below.

### 1. Import the project
1. **vercel.com** › **Add New…** › **Project**.
2. Under **Import Git Repository**, find **graphx-hub** › **Import**.
   If it isn't listed: **Adjust GitHub App Permissions** › **Only select repositories** › add
   **graphx-hub** › **Save**, then come back.
3. On the **Configure Project** screen:
   - **Project Name**: `graphx-hub`
   - **Root Directory**: **Edit** › pick **apps/web** › **Continue**
   - **Framework Preset**: **Vite** (should be picked automatically)
   - **Build and Output Settings**: leave as is. `vercel.json` overrides them
     (install `pnpm install --frozen-lockfile --filter web...`, build `pnpm run build`, output `dist`).
   - **Environment Variables**: add one:
     `ENABLE_EXPERIMENTAL_COREPACK` = `1`
     (makes Vercel use pnpm 10.24 from `package.json` instead of guessing from the lockfile).
4. **Deploy**. The first build takes about a minute. You get a `graphx-hub-xxxx.vercel.app` URL.
   It loads the login screen, but **logging in there will not work**. That's expected: `vercel.app`
   isn't on the same site as `api.thegraphxdude.com`, so the cookie isn't sent and the API doesn't
   allow that origin.

### 2. Node version
1. Project › **Settings** › **Build and Deployment** (or **General**) › **Node.js Version** › **22.x** › **Save**.
2. Also check **Root Directory** is `apps/web` and **Include files outside the root directory in the
   Build Step** is **on** (the default; needed for `packages/shared`).

### 3. Custom domain `hub.thegraphxdude.com`
1. Project › **Settings** › **Domains** › **Add Domain**.
2. Enter `hub.thegraphxdude.com` › **Add**. If asked, choose **Connect to an environment: Production**
   (not a redirect).
3. The DNS for thegraphxdude.com is already managed by Vercel, so the record is created for you and
   the domain shows **Valid Configuration** within a minute or two (HTTPS certificate is automatic).
   Don't touch the apex `thegraphxdude.com` entry, which belongs to your other site.
4. If it shows **Invalid Configuration** after 5 minutes: **vercel.com** › **Domains** ›
   **thegraphxdude.com** › **DNS Records**, and check there is no old `hub` record that conflicts. Tell
   Claude what it shows.

### 4. Redeploy so the build picks up the Node version
**Deployments** › newest › **⋯** › **Redeploy** (without the build cache).

### 5. Check (on your phone, in Chrome)
1. Open **https://hub.thegraphxdude.com**. The login screen appears.
2. Log in with the account you seeded in D.1 step 6. You land on **Today**.
3. Tap **Money**, then **Bills**. Pull down to refresh: the Bills screen loads again (no Vercel 404).
4. Close Chrome completely (swipe it away), open the hub URL again: you are still logged in.
5. Optional, on your PC: DevTools › **Application** › **Cookies** › `https://api.thegraphxdude.com`
   shows `gx_session` with **HttpOnly**, **Secure**, **SameSite Lax**.

D.2 is done when all of these pass.

### If login fails
- **"Can't reach the server"**: open https://api.thegraphxdude.com/health. If it doesn't show
  `{"ok":true,"db":true}`, the API is down (Railway › api › Deployments).
- **Login seems to work but you're sent back to the login screen**: the cookie isn't being sent. Check
  you're on `hub.thegraphxdude.com` (not the `vercel.app` URL), and Railway › api › Variables ›
  `WEB_ORIGIN` is exactly `https://hub.thegraphxdude.com` (no trailing slash).
- **Browser console says "blocked by CORS policy"**: same `WEB_ORIGIN` check as above.

---

## Later deploys
- Pushing to `main` redeploys the API only when `apps/api/`, `packages/shared/`, `pnpm-lock.yaml` or `railway.json` change.
- New migrations apply automatically on start. If a migration fails, the new version never goes live and the old one keeps running.
- Pushing to `main` redeploys the web app only when `apps/web/`, `packages/shared/`, `pnpm-lock.yaml`,
  the root `package.json` or `pnpm-workspace.yaml` change (Vercel's `ignoreCommand` in `vercel.json` compares with the last deployed commit).
  Other branches get a preview URL, which can't log in (see D.2 step 1).
- Step D.4 adds GitHub Actions and turns on Railway's **Wait for CI**, so only green commits deploy.

## Test the image locally
```bash
docker build -f apps/api/Dockerfile -t graphx-api .
docker run --rm -p 4001:4000 \
  -e DATABASE_URL=postgresql://graphx:graphx@host.docker.internal:5433/graphx_hub \
  -e WEB_ORIGIN=https://hub.thegraphxdude.com graphx-api
# then: curl http://localhost:4001/health
```
