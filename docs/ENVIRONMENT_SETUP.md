# ALP Tools — Environment Configuration Guide

Run `npm run setup:env` (`scripts/setup-env.mjs`) to interactively generate cryptographically random JWT/worker secrets, configure `server/.env` & `client/.env`, and validate formats without printing or committing secrets to Git.

Backend variables are validated with **Zod v4** in `server/src/config/env.js`. When `NODE_ENV=production`, startup enforces `JWT_ACCESS_SECRET.length >= 32` and `JWT_REFRESH_SECRET.length >= 32`.

---

## 1. Backend Environment Variables (`server/.env`)

| Variable | Required | Default / Example | Purpose & How to Obtain | Verification |
|---|---|---|---|---|
| `NODE_ENV` | Yes (prod) | `development` / `production` | Controls `Secure` cookies, secret enforcement, and redacted errors | Startup logs |
| `PORT` | No | `5000` | Express API port | `GET /api/v1/health` → `200` |
| `APP_URL`, `CLIENT_URL`, `API_URL` | Yes (staging/prod) | `https://yourdomain.com` | CORS origins (`CLIENT_URL` comma-separated), OAuth callback base, email URLs | CORS headers & `/auth/google` |
| `MONGODB_URI` | Yes (staging/prod) | `mongodb+srv://...` | MongoDB Atlas → Project → Cluster → Connect → Drivers (`readWrite` DB user scoped to `alp_tools_staging` / `alp_tools_prod`) | `GET /api/v1/ready` → `200` |
| `JWT_ACCESS_SECRET` | Yes (prod) | `>= 32` chars hex | Signs access JWTs & derives AES-256-GCM key for Admin MFA secrets | Login, MFA enroll |
| `JWT_REFRESH_SECRET` | Yes (prod) | `>= 32` chars hex | Separate refresh secret | `/auth/refresh` |
| `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_TTL` | No | `15m`, `7d` | Token lifetimes | JWT `exp` / Session TTL |
| `DOCUMENT_WORKER_URL` | Yes (worker tools) | `http://127.0.0.1:8001` | Internal URL to `workers/document-processor` (`http://pdf-worker:8001` in Docker Compose) | `GET /api/v1/site/integrations-status` (`documentWorker: "healthy"`) |
| `WORKER_SHARED_SECRET` | Yes (worker tools) | `>= 24` chars hex | Shared `X-Worker-Secret` authenticating Express → Worker calls | Protected worker endpoints |
| `WORKER_TIMEOUT_MS` | No | `45000` | Per-job execution timeout in milliseconds | Worker cancellation/timeout |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Optional | `gemini-2.5-flash` | Google AI Studio key for all 8 AI tools | Test prompt + activate AI tools in registry |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional | Gmail App Password / Resend (`587`) | Transactional emails (verification, password reset, security alerts) | `smtp.connected: true` in `/admin/system-health` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Optional | `{API_URL}/api/v1/auth/google/callback` | Google Cloud Console → OAuth 2.0 Web Client | `/api/v1/auth/google` redirect |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Optional | `rzp_test_*` (staging) | Razorpay Test Mode API Keys & Webhook Secret | `POST /api/v1/payments/create-order` + webhook |
| `REDIS_URL`, `CLOUDINARY_*`, `SENTRY_DSN` | Optional | Provider URLs | Optional cache/rate-limiting, media assets, error monitoring | Provider dashboards |

---

## 2. Frontend Public Variables (`client/.env`)

> Never place backend secrets in `client/.env` (`VITE_*` values are compiled into browser bundles).

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `VITE_API_URL` | Yes | `https://api-staging.yourdomain.com/api/v1` | Backend API base URL |
| `VITE_APP_URL` | Yes | `https://staging.yourdomain.com` | Canonical URL for SEO metadata & `sitemap.xml` |
| `VITE_APP_NAME` | No | `ALP Tools` | Display name |
| `VITE_GOOGLE_CLIENT_ID` | Optional | `...apps.googleusercontent.com` | Shows Google OAuth button on `/login` & `/register` |
| `VITE_RAZORPAY_KEY_ID` | Optional | `rzp_test_...` | Public Razorpay Checkout Key ID |
| `VITE_ANALYTICS_ID` | Optional | `G-...` | Optional public analytics ID |
