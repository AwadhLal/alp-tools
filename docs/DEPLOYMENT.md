# ALP Tools — Production Deployment & Operations Guide

This guide covers end-to-end deployment of the **ALP Tools** monorepo across **GitHub**, **MongoDB Atlas**, **Render** (Express REST API + Docker Document/Image Worker), **Vercel** (React Vite SPA + PWA + OCR assets), and external integrations.

---

## 1. Repository & Workspace Structure Verification

- **Root (`package.json`)**: npm workspaces (`packages/*`, `client`, `server`), `engines`: `node >= 20.0.0`, `npm >= 10.0.0` (pinned to `22.14.0` in `.node-version` and `render.yaml`).
- **Shared (`@alp-tools/shared`)**: Single source of truth for the `56` tool definitions (`48` active client/hybrid/worker tools, `8` AI tools awaiting live `GEMINI_API_KEY` verification). Resolved natively by npm workspaces during `npm ci`.
- **Frontend (`client/package.json`)**: React 18 + Vite 6. `predev` and `prebuild` copy `tesseract.js` WASM/worker files into `client/public/ocr/` (`gitignored`), then generate `sitemap.xml` and `robots.txt`.
- **Backend (`server/package.json`)**: Express 4 + Mongoose 9 + Zod 4. Production startup enforces `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` >= 32 characters and distinct.
- **Worker (`workers/document-processor/`)**: Non-root Python 3.12 FastAPI Docker container (`UID 10001`) running `qpdf`, `pypdf` AES-256, `Pillow`, `onnxruntime`, and Apache-2.0 `u2netp.onnx`.

---

## 2. Hosting Configuration Matrix

### A. Vercel (Frontend — React Vite + PWA)
- **Root config**: `vercel.json` (recommended when **Root Directory** = `.`). Also compatible with `client/vercel.json` if **Root Directory** = `client` (requires "Include source files outside Root Directory" enabled so `@alp-tools/shared` resolves).
- **Install Command**: `npm ci`
- **Build Command**: `npm run build`
- **Output Directory**: `client/dist`
- **Security & Caching**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, immutable `/assets/*` cache, SPA fallback rewrite to `/index.html`.
- **SEO & PWA**: `generateSeoAssets.js` uses `VITE_APP_URL` (with automatic `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` fallback) to build `sitemap.xml` and `robots.txt`; `manifest.webmanifest`, `sw.js` (static-only cache; bypasses `/api/*`, `/dashboard`, `/admin`), and custom icons (`icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) ship in `client/public/`.

### B. Render (Backend API — `render.yaml`)
- **Service Type**: Web Service (`Node`)
- **Root Directory**: `.` (monorepo root)
- **Runtime**: Node `22.14.0`
- **Build Command**: `npm ci --omit=dev --workspace=server --workspace=packages/shared`
- **Start Command**: `npm run start --workspace=server`
- **Health Check Path**: `/api/v1/health` (liveness) and `/api/v1/ready` (MongoDB connectivity check)
- **Cross-Origin Auth & Security**:
  - When `APP_URL` (Vercel) and `API_URL` (Render) are distinct `https://` origins in `NODE_ENV=production`, `env.isCrossSiteHttps` automatically configures the HttpOnly refresh cookie as `Secure; SameSite=None` (`path: /api/v1/auth`).
  - `CLIENT_URL` controls strict CORS allowlisting (`credentials: true`, exposed processing metadata headers `X-Original-Size`, `X-Processed-Size`, `X-Saved-Percent`, `X-Engine`, `X-Image-Width`, `X-Image-Height`).
  - `app.set('trust proxy', 1)` ensures rate limiters and TLS headers evaluate accurately behind Render's proxy.

### C. Render / Docker Container Host (Isolated Document & Image Worker)
- **Dockerfile**: `workers/document-processor/Dockerfile` (non-root user `worker`, `qpdf`, `onnxruntime`, `u2netp.onnx`, `ENABLE_GS_COMPRESSION=false` default to avoid AGPL obligations).
- **Root Directory**: `workers/document-processor`
- **Runtime**: Docker (honors Render's injected `$PORT`, defaults to `8001`)
- **Health Check Path**: `/health`
- **Isolation & Safety**: Authenticated on every processing route via `X-Worker-Secret`, `50` MB max upload, `4` concurrent job semaphore, `45` s timeout, cooperative `/jobs/{id}/cancel`, and automatic per-job `TemporaryDirectory` cleanup. Do **not** expose the worker directly to end users; route only through the Express API (`DOCUMENT_WORKER_URL`).
- **Docker Compose (Local / VPS Staging)**: `docker-compose.yml` networks `server` and `pdf-worker` over private bridge `alp-internal` (`read_only: true`, `/tmp` `tmpfs:size=256M`, `mem_limit: 1g`, `cpus: 1.5`, `no-new-privileges:true`), with optional `--profile local-db`.

---

## 3. Complete Environment Variables by Hosting Service

| Variable | Where to Configure | Required | Production Value / Format | Purpose |
|---|---|---|---|---|
| `VITE_API_URL` | **Vercel** | Yes | `https://<your-render-api>.onrender.com/api/v1` | Backend REST API endpoint |
| `VITE_APP_URL` | **Vercel** | Yes | `https://<your-app>.vercel.app` (or custom domain) | Canonical SEO tags, `sitemap.xml`, `robots.txt` |
| `VITE_APP_NAME` | **Vercel** | No | `ALP Tools` | Application brand name |
| `VITE_GOOGLE_CLIENT_ID` | **Vercel** | Optional | Google OAuth Client ID | Enables Google login button in UI |
| `VITE_RAZORPAY_KEY_ID` | **Vercel** | Optional | `rzp_test_...` (staging/test) | Public Razorpay Checkout key |
| `VITE_ANALYTICS_ID` | **Vercel** | Optional | Analytics measurement ID | Optional public analytics |
| `NODE_ENV` | **Render API** | Yes | `production` | Enables strict secrets, `Secure` cookies, redacted errors |
| `NODE_VERSION` | **Render API** | Yes | `22.14.0` | Matches Mongoose 9 / Zod 4 runtime |
| `PORT` | **Render API** | No | `5000` (Render sets automatically) | HTTP listen port |
| `MONGODB_URI` | **Render API** | Yes | `mongodb+srv://<user>:<pass>@.../alp_tools_prod?...` | MongoDB Atlas cluster connection string |
| `JWT_ACCESS_SECRET` | **Render API** | Yes | Random `>= 32` byte hex | Signs 15m access JWTs & encrypts Admin TOTP MFA secrets |
| `JWT_REFRESH_SECRET` | **Render API** | Yes | Distinct random `>= 32` byte hex | Independent refresh configuration secret |
| `APP_URL` | **Render API** | Yes | `https://<your-app>.vercel.app` | Verification/reset email links & OAuth redirects |
| `CLIENT_URL` | **Render API** | Yes | `https://<your-app>.vercel.app` | CORS origin allowlist (comma-separated for multiple domains) |
| `API_URL` | **Render API** | Yes | `https://<your-render-api>.onrender.com` | Public API origin for cross-site cookie detection |
| `DOCUMENT_WORKER_URL` | **Render API** | Yes (for Compress/Protect/Unlock PDF & BG Remover) | Private Render worker URL (e.g. `http://alp-tools-worker:10000` or HTTPS worker URL) | Express → Worker proxy target |
| `WORKER_SHARED_SECRET` | **Render API + Worker** | Yes (must match) | Random `>= 24` byte hex | Authenticates `X-Worker-Secret` calls |
| `WORKER_TIMEOUT_MS` | **Render API** | No | `45000` | Upstream worker request timeout |
| `MAX_UPLOAD_SIZE_MB` | **Render API + Worker** | No | `50` | Upload cap (`WORKER_MAX_FILE_MB` on worker) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | **Render API** | Optional (required for 8 AI tools) | Secret key / `gemini-2.5-flash` | Gemini AI backend requests (never expose on Vercel) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | **Render API** | Optional | `https://<your-render-api>.onrender.com/api/v1/auth/google/callback` | Google OAuth PKCE flow |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | **Render API** | Optional | `smtp.gmail.com`, `587`, Gmail + 16-char App Password | Verification, password reset, security alerts |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | **Render API** | Optional (Test Mode first) | `rzp_test_...` + webhook secret for `/api/v1/webhooks/razorpay` | Order verification & webhook idempotency |
| `CLOUDINARY_*`, `REDIS_URL`, `SENTRY_DSN` | **Render API** | Optional | Provider keys/DSNs | Optional asset storage, Redis rate-limit/cache, Sentry monitoring |
| `WORKER_MAX_CONCURRENT_JOBS`, `WORKER_JOB_TIMEOUT_SEC`, `ENABLE_GS_COMPRESSION` | **Render Worker** | No | `4`, `45`, `false` | Worker resource concurrency, timeout, engine flag |

---

## 4. Step-by-Step Deployment Procedure

### Step 1: Push Clean Code to GitHub
```bash
git add .
git status   # Confirm zero .env files, no node_modules, no client/dist
git commit -m "ALP Tools production deployment ready"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

### Step 2: Provision MongoDB Atlas (`alp_tools_staging` / `alp_tools_prod`)
1. Create cluster → **Database Access**: create a least-privilege `readWrite` user (`alp_api`).
2. **Network Access**: restrict to Render egress IPs (or staging CIDR).
3. Copy Drivers URI and append `/alp_tools_staging` (or `/alp_tools_prod`) before `?retryWrites=true`.

### Step 3: Deploy Isolated Document Worker on Render (Docker)
1. Render Dashboard → **New + → Private Service** (or Web Service behind `X-Worker-Secret` if on Starter tier without private networking).
2. Connect GitHub repo → **Root Directory**: `workers/document-processor` → **Language**: `Docker`.
3. Select **at least `1 GB` RAM** (Standard / Starter+ — `512 MB` free tier can OOM on `u2netp.onnx` + PDF tasks).
4. Configure env vars: `WORKER_SHARED_SECRET`, `WORKER_MAX_FILE_MB=50`, `WORKER_MAX_CONCURRENT_JOBS=4`, `WORKER_JOB_TIMEOUT_SEC=45`, `ENABLE_GS_COMPRESSION=false`.
5. Wait for `/health` → `200 OK` (`u2netpOnnx: true`, `pypdfAes256: true`).

### Step 4: Deploy Express Backend on Render (`render.yaml`)
1. Render Dashboard → **New + → Blueprint** (or Web Service using Root Directory `.`).
2. Set all required secrets (`MONGODB_URI`, 32+ byte distinct `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`, `APP_URL`, `CLIENT_URL`, `API_URL`, `DOCUMENT_WORKER_URL`, `WORKER_SHARED_SECRET`) plus desired optional credentials (`GEMINI_API_KEY`, Gmail `SMTP_*`, Google OAuth, Razorpay `rzp_test_*`).
3. Verify `GET https://<render-api>/api/v1/ready` returns `200 OK` (`database: "connected"`).
4. Run `node server/scripts/createSuperAdmin.js` from Render Shell once, log in, and enroll **TOTP MFA** at `/dashboard/security`.

### Step 5: Deploy React Vite Frontend on Vercel
1. Vercel Dashboard → **Add New Project** → Import GitHub repo.
2. Keep **Root Directory** = `.` (root `vercel.json` handles `npm ci`, `npm run build`, output `client/dist`).
3. Add `VITE_API_URL`, `VITE_APP_URL`, `VITE_APP_NAME` (and optional `VITE_GOOGLE_CLIENT_ID`, `VITE_RAZORPAY_KEY_ID`).
4. After first deploy, update Render's `APP_URL` and `CLIENT_URL` to the exact `https://...vercel.app` (or custom) domain and trigger a Render redeploy if CORS origin changed.
5. Configure external webhooks & OAuth redirects in provider consoles:
   - **Google Cloud OAuth**: Authorized redirect URI `https://<render-api>/api/v1/auth/google/callback`
   - **Razorpay Test Webhook**: Webhook URL `https://<render-api>/api/v1/webhooks/razorpay`

---

## 5. Hosting Resource Estimates & Free-Tier Limitations

- **Vercel Hobby (`\$0/mo`)**: Fine for non-commercial staging/testing; commercial SaaS usage requires Vercel Pro (`\$20/mo`).
- **Render Free Web Service (`\$0/mo`)**: Spins down after 15 minutes idle (`~30–60s` cold starts) and caps RAM at `512 MB` — acceptable for staging API testing, **not** recommended for live production API or the Python ONNX worker (`u2netp.onnx` + PDF tasks need `>= 1 GB` RAM to avoid OOM kills).
- **Render Always-On Starter Stack (`~\$35–\$65/mo` baseline)**: Vercel Pro (`\$20/mo`) + Render API Starter (`\$7/mo`, `512 MB`) + Render Docker Worker (`\$7–\$25/mo`, `1–2 GB` RAM) + MongoDB Atlas (`\$0` M0 staging or `\$9–\$57/mo` production with daily backups) + Razorpay per-transaction fee + Gemini token usage capped via `UsageQuota`.

---

## 6. Incident Recovery & Secret Rotation
- **Rollback**: Promote previous Vercel deployment or roll back Render deploy (`main`).
- **Compromised Secrets**: Rotate `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `WORKER_SHARED_SECRET` / `GEMINI_API_KEY` / `RAZORPAY_*` in Render & provider dashboards immediately. Note that `JWT_ACCESS_SECRET` also derives the AES-256-GCM key for stored Admin TOTP MFA secrets; plan admin MFA re-enrollment if rotating `JWT_ACCESS_SECRET`.
