<div align="center">
  <img src="client/public/icons/icon.svg" alt="ALP Tools Logo" width="72" height="72" />
  <h1>ALP Tools</h1>
  <p><strong>One Platform. Every Digital Need.</strong></p>
  <p>
    Privacy-first all-in-one digital utility SaaS platform featuring <strong>56 tools across 7 categories</strong>,
    user accounts, Business Workspace, Admin console with mandatory TOTP MFA, and isolated document/AI processing.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Version-1.0.0-2563EB?style=flat-square" alt="Version 1.0.0" />
    <img src="https://img.shields.io/badge/Launched-December%2031%2C%202026-0F172A?style=flat-square" alt="Launched December 31, 2026" />
    <img src="https://img.shields.io/badge/Node.js-22.14.0-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 22.14.0" />
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
    <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.12" />
    <img src="https://img.shields.io/badge/Tools-56%20Active-16A34A?style=flat-square" alt="56 Active Tools" />
  </p>

  <p>
    <a href="https://alp-tools.vercel.app/">Live Website</a>
    ·
    <a href="https://github.com/AwadhLal/alp-tools">GitHub Repository</a>
    ·
    <a href="https://alp-tools.vercel.app/tools">Browse Tools</a>
    ·
    <a href="https://alp-tools.vercel.app/changelog">Changelog</a>
    ·
    <a href="https://alp-tools.vercel.app/faq">FAQ</a>
  </p>
</div>

---

## Project Overview

- **Platform Name:** ALP Tools
- **Tagline:** One Platform. Every Digital Need.
- **Founder & Developer:** Awadh Lal
- **Official Launch Date:** December 31, 2026 *(permanently fixed initial public release date)*
- **Current Version:** `v1.0.0`
- **Country of Origin:** India
- **Frontend URL:** https://alp-tools.vercel.app/
- **Backend API URL:** https://alp-tools-api.onrender.com
- **Document Worker URL:** https://alp-tools-worker.onrender.com
- **Repository:** https://github.com/AwadhLal/alp-tools

**Mission:** Deliver fast, honest, privacy-first everyday digital utilities for students, developers, professionals, and small businesses across desktop and mobile without forced sign-ups or unnecessary uploads.

**Vision:** Maintain a transparent hybrid processing architecture where browser-capable utilities execute directly on the user's device while server-side and AI workflows remain explicitly labeled, isolated, quota-guarded, and verifiable.

---

## Key Features

- **56 Utilities in 7 Categories:** PDF, Image, Student, Developer, Daily Utility, Business, and AI Tools powered by a shared `@alp-tools/shared` tool registry.
- **Privacy-First Hybrid Processing:** 40 browser-only tools + 4 hybrid browser tools execute locally via Web APIs, WASM, Canvas, Web Crypto, and Web Workers; every tool page displays its processing mode explicitly.
- **Isolated Document & Image Worker:** Dedicated Python FastAPI container handling PDF compression (`pypdf` + `Pillow`), AES-256 PDF protection & password unlock (`qpdf`/`pypdf`), and neural image background removal (`onnxruntime` + `u2netp.onnx`), capped at **5 MB** per upload for free-tier stability.
- **Offline Browser OCR:** Locally hosted `tesseract.js` worker, WASM runtime, and compressed English/Hindi (`eng`, `hin`) traineddata served from `client/public/ocr/`.
- **Authentication & Security:** Email/password registration, Google OAuth 2.0 PKCE, email verification, password reset, rotating HttpOnly refresh cookies with reuse detection, CSRF headers, per-user session revocation, and JSON data export/account deletion.
- **Admin Console & Mandatory MFA:** Role-based access control (`USER`, `ADMIN`, `SUPER_ADMIN`), mandatory RFC 6238 TOTP MFA (`AES-256-GCM` secrets, replay guard, 8 hashed recovery codes), audit logs, blog CMS, global Announcement Banner management, maintenance mode (preserving admin access), dynamic footer/social/brand settings, and system health diagnostics.
- **Business Workspace:** Customers, decimal-safe (`decimal.js`) GST invoices and quotations with PDF export, expense tracking, immutable-reversal Udhaar credit/debit ledger, and CSV business reports.
- **Gemini AI Tools:** Backend-proxied Gemini (`gemini-3.5-flash-lite`) tools with explicit pre-submission privacy consent, prompt-injection boundaries, per-IP rate limits, and plan-based daily quotas.
- **Payments & Monetization Layer:** Configurable plans (`Free`, `Pro`, `Business`), Razorpay Test Mode order/signature/webhook verification (live commercial payments paused until policy/merchant approval), and plan-aware AdSense slots.
- **Accessibility, i18n & SEO:** Light/dark themes, English & Hindi UI localization (`i18next`), responsive `320px–1920px` layouts, installable PWA shell, canonical metadata, Schema.org JSON-LD (`WebSite`, `Organization`, `SoftwareApplication`, `FAQPage`), and auto-generated `sitemap.xml` / `robots.txt`.

---

## Complete List of 56 Tools

Every tool is defined in [`packages/shared/src/tool-definitions/registry.js`](packages/shared/src/tool-definitions/registry.js) (`56/56` active in registry). Browser tools run without file uploads; server/hybrid tools enforce a **5 MB** file limit on server uploads.

### 1. PDF Tools (8)
| Tool | Route | Processing Mode | Engine / Library | Notes |
|---|---|---|---|---|
| Merge PDF | `/tools/pdf/merge-pdf` | Browser | `pdf-lib` | 5 MB dropzone cap; rejects encrypted PDFs |
| Split PDF | `/tools/pdf/split-pdf` | Browser | `pdf-lib`, `jszip` | Bounded by browser tab RAM |
| Compress PDF | `/tools/pdf/compress-pdf` | Python Worker | `pypdf`, `Pillow` | Low/Medium/High presets; Ghostscript disabled by default |
| JPG to PDF | `/tools/pdf/jpg-to-pdf` | Browser | `pdf-lib` | Local conversion |
| PDF to JPG | `/tools/pdf/pdf-to-jpg` | Browser | `pdfjs-dist`, `jszip` | Lazy-loaded; CPU-intensive on multi-page PDFs |
| Rotate PDF | `/tools/pdf/rotate-pdf` | Browser | `pdf-lib` | 90/180/270 rotation |
| Protect PDF | `/tools/pdf/protect-pdf` | Python Worker | `qpdf` / `pypdf` AES-256 | Passwords never persisted or logged |
| Unlock PDF | `/tools/pdf/unlock-pdf` | Python Worker | `qpdf` / `pypdf` | Authorized unlock using user-supplied password |

### 2. Image Tools (8)
| Tool | Route | Processing Mode | Engine / Library | Notes |
|---|---|---|---|---|
| Image Compressor | `/tools/image/image-compressor` | Browser | `browser-image-compression` | Inline mode compatible with strict CSP |
| Image Resizer | `/tools/image/image-resizer` | Browser | Canvas API | Local PNG/JPEG/WebP resize |
| Image Cropper | `/tools/image/image-cropper` | Browser | Canvas API | Interactive crop preview |
| Image Converter | `/tools/image/image-converter` | Browser | Canvas API | PNG, JPEG, WebP conversion |
| Passport Size Photo Maker | `/tools/image/passport-size-photo-maker` | Browser | Canvas API, `jspdf` | Printable sheet export |
| Signature Resizer | `/tools/image/signature-resizer` | Browser | Canvas API | Dimension & KB guidance |
| Background Remover | `/tools/image/background-remover` | Python Worker | `onnxruntime`, `u2netp.onnx` | RGBA transparent PNG; scales >`3072 px` |
| Image to Text (OCR) | `/tools/image/image-to-text` | Browser | `tesseract.js` + local `/ocr/*` | English & Hindi offline models |

### 3. Student Tools (8)
- **CGPA Calculator** (`/tools/student/cgpa-calculator`) — Browser (`decimal.js`)
- **Percentage Calculator** (`/tools/student/percentage-calculator`) — Browser (`decimal.js`)
- **Attendance Calculator** (`/tools/student/attendance-calculator`) — Browser
- **Marks Calculator** (`/tools/student/marks-calculator`) — Browser (`decimal.js`)
- **Study Planner** (`/tools/student/study-planner`) — Hybrid Browser (`localStorage`)
- **Resume Builder** (`/tools/student/resume-builder`) — Hybrid Browser (`jspdf`)
- **Typing Speed Test** (`/tools/student/typing-speed-test`) — Browser
- **Word Counter** (`/tools/student/word-counter`) — Browser (`Intl.Segmenter`)

### 4. Developer Tools (8)
- **JSON Formatter** (`/tools/developer/json-formatter`) — Browser
- **Base64 Encoder & Decoder** (`/tools/developer/base64-encoder-decoder`) — Browser (`TextEncoder`)
- **JWT Decoder** (`/tools/developer/jwt-decoder`) — Browser (inspects payload/header without signature keys)
- **Regex Tester** (`/tools/developer/regex-tester`) — Browser (capped at 500 matches)
- **UUID Generator** (`/tools/developer/uuid-generator`) — Browser (`crypto.randomUUID`)
- **Color Picker** (`/tools/developer/color-picker`) — Browser
- **HTML Preview** (`/tools/developer/html-preview`) — Browser (sandboxed `iframe`)
- **URL Encoder & Decoder** (`/tools/developer/url-encoder-decoder`) — Browser

### 5. Daily Utility Tools (8)
- **Age Calculator** (`/tools/utility/age-calculator`) — Browser
- **EMI Calculator** (`/tools/utility/emi-calculator`) — Browser (`decimal.js`)
- **QR Code Generator** (`/tools/utility/qr-code-generator`) — Browser (`qrcode`)
- **Password Generator** (`/tools/utility/password-generator`) — Browser (`crypto.getRandomValues`)
- **Unit Converter** (`/tools/utility/unit-converter`) — Browser (`decimal.js`)
- **Discount Calculator** (`/tools/utility/discount-calculator`) — Browser (`decimal.js`)
- **Date Calculator** (`/tools/utility/date-calculator`) — Browser
- **Text Case Converter** (`/tools/utility/text-case-converter`) — Browser

### 6. Business Tools (8)
- **Invoice Generator** (`/tools/business/invoice-generator`) — Hybrid Browser PDF (`jspdf`, `decimal.js`) + optional Atlas save
- **Quotation Generator** (`/tools/business/quotation-generator`) — Hybrid Browser PDF + optional Atlas save/convert
- **GST Calculator** (`/tools/business/gst-calculator`) — Browser (`decimal.js`)
- **Profit Calculator** (`/tools/business/profit-calculator`) — Browser (`decimal.js`)
- **Digital Visiting Card** (`/tools/business/digital-visiting-card`) — Browser (`qrcode`, vCard)
- **Bill Generator** (`/tools/business/bill-generator`) — Browser (`decimal.js`, `jspdf`)
- **Expense Tracker** (`/tools/business/expense-tracker`) — Node API + MongoDB Atlas (auth required)
- **Udhaar Manager** (`/tools/business/udhaar-manager`) — Node API + MongoDB Atlas (auth required)

### 7. AI Tools (8)
All 8 AI tools run over HTTPS through the authenticated Express backend using Gemini (`gemini-3.5-flash-lite`) with explicit consent, `15 req/min/IP` rate limiting, and daily user quotas (`15` Free / `150` Pro / `500` Business):
- **AI Resume Analyzer** (`/tools/ai/ai-resume-analyzer`)
- **AI Email Writer** (`/tools/ai/ai-email-writer`)
- **AI Text Summarizer** (`/tools/ai/ai-text-summarizer`)
- **AI Grammar Checker** (`/tools/ai/ai-grammar-checker`)
- **AI Application Writer** (`/tools/ai/ai-application-writer`)
- **AI Interview Assistant** (`/tools/ai/ai-interview-assistant`)
- **AI Translator** (`/tools/ai/ai-translator`)
- **AI Document Assistant** (`/tools/ai/ai-document-assistant`)

---

## Technology Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS, shadcn/ui conventions, React Router DOM 7, TanStack Query 5, Zustand 5, i18next / react-i18next, Lucide React, Sonner, `pdf-lib`, `pdfjs-dist`, `jspdf`, `jszip`, `browser-image-compression`, `tesseract.js`, `qrcode`, `decimal.js`
- **Backend:** Node.js `22.14.0`, Express 4, MongoDB Atlas & Mongoose 9, Zod 4, JWT (`jsonwebtoken`), `bcrypt`, `multer`, Nodemailer / Brevo HTTP API / Resend HTTP API, Helmet, CORS, Express Rate Limit, Pino
- **Document Worker:** Python 3.12, FastAPI, Uvicorn, `qpdf`, `pypdf`, `Pillow`, `numpy`, `onnxruntime`, `u2netp.onnx` (Apache-2.0), `cryptography`
- **Tooling & CI:** npm workspaces, Vitest 3, Supertest, Testing Library, Pytest, ESLint 9, GitHub Actions

---

## System Architecture

```mermaid
flowchart LR
  User["User Browser (React Vite SPA + PWA)"] -->|Client-side tools| LocalEngines["Local WASM / Canvas / pdf-lib / OCR"]
  User -->|REST JSON & Auth Cookies| API["Node.js Express API (Render Free)"]
  API -->|Users, Business, Quotas, Audit| DB[("MongoDB Atlas M0")]
  API -->|AI Prompts + Quotas| Gemini["Gemini API (gemini-3.5-flash-lite)"]
  API -->|Signup / Reset Email via HTTPS 443| Brevo["Brevo / Resend HTTPS Email (SMTP local)"]
  API -->|OAuth 2.0 PKCE| Google["Google OAuth"]
  API -->|Test Orders & Webhooks| Razorpay["Razorpay Test Mode"]
  API -->|X-Worker-Secret + 5 MB Cap| Worker["Python FastAPI Worker (Render Free Docker)"]
  Worker -->|qpdf / pypdf / u2netp.onnx| TempDir["Per-Job Ephemeral Temp Dir (Auto-Wiped)"]
```

---

## Monorepo Folder Structure

```text
alp-tools/
├── .github/workflows/ci.yml      # GitHub Actions CI (lint, test, build, prod audit)
├── client/                       # React 18 Vite SPA + PWA + local OCR assets
│   ├── public/                   # manifest.webmanifest, sw.js, icons/, ocr/, _headers, _redirects
│   ├── scripts/                  # copyOcrAssets.js, generateSeoAssets.js
│   ├── src/
│   │   ├── components/           # ui/, common/ (AnnouncementBanner, SeoHead, SocialLinksList), layout/, tools/, auth/
│   │   ├── data/                 # faqData.js (39 EN/HI Q&As)
│   │   ├── features/             # 7 tool feature modules + auth
│   │   ├── hooks/                # usePublicSettings.js
│   │   ├── locales/              # en.json, hi.json, i18n.js
│   │   ├── pages/                # Home, Tools, Category, About, Changelog, Faq, Pricing, Legal, Admin, Business, Dashboard
│   │   ├── registry/             # Lazy component mapping
│   │   ├── services/             # apiClient.js, workerClient.js
│   │   ├── stores/               # authStore.js, themeStore.js
│   │   └── utils/                # fileHelpers.js, toolEngines/
│   └── tests/                    # Vitest + React Testing Library suites
├── packages/
│   └── shared/                   # @alp-tools/shared (brand constants, categories, Zod schema, 56-tool registry)
├── server/                       # Express REST API + Mongoose models + services
│   ├── scripts/                  # createSuperAdmin.js CLI
│   ├── src/
│   │   ├── config/               # env.js (Zod), db.js, logger.js
│   │   ├── constants/            # plans.js
│   │   ├── controllers/          # auth, mfa, user, admin, business, ai, billing, processing, publicContent, catalog, activity
│   │   ├── middlewares/          # auth (RBAC, CSRF, MFA), validate, requestId, errorHandler
│   │   ├── models/               # 23 Mongoose schemas + TTL indexes
│   │   ├── routes/               # Express API v1 routers
│   │   └── services/             # email, gemini, integrationHealth, mfa, razorpay, siteSettings, token, worker, etc.
│   └── tests/                    # Vitest + Supertest API & security tests
├── workers/
│   └── document-processor/       # Isolated FastAPI Docker worker (PDF compress/protect/unlock, U2-Net bg removal)
├── scripts/                      # setup-env.mjs interactive configuration wizard
├── docs/                         # Local technical reports & operational guides (excluded from public Git)
├── render.yaml                   # Render Blueprint (Free Node API + Free Docker Worker)
├── vercel.json                   # Vercel SPA security headers, cache headers, and rewrites
└── docker-compose.yml            # Local multi-container API + isolated worker setup
```

> Note: The `docs/` directory is listed in `.gitignore` so internal audit reports and operational notes stay local and are not pushed to the public repository.

---

## Local Development Setup

### Prerequisites
- **Node.js `>= 20.0.0`** (`22.14.0` recommended) & **npm `>= 10.0.0`**
- **Python `3.12+`** (for running `workers/document-processor` locally without Docker)
- **Docker Desktop** (optional, for containerized worker/compose testing)
- **MongoDB Atlas M0** URI (or local MongoDB for persistent auth/business features)

### 1. Install Dependencies
```bash
git clone https://github.com/AwadhLal/alp-tools.git
cd alp-tools
npm install
pip install -r workers/document-processor/requirements.txt
```

### 2. Configure Environment Variables
Run the interactive setup wizard (or copy `.env.example`, `server/.env.example`, `client/.env.example`, and `workers/document-processor/.env.example`):

```bash
npm run setup:env
```

Key placeholders (`server/.env` & `client/.env` — **never commit `.env` files**):

| Scope | Variable | Example / Placeholder | Purpose |
|---|---|---|---|
| Backend | `MONGODB_URI` | `mongodb+srv://<user>:<pass>@<cluster>/alp_tools` | MongoDB Atlas database |
| Backend | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Distinct `>=32`-byte random hex strings | JWT & MFA AES-256-GCM key |
| Backend | `APP_URL`, `CLIENT_URL`, `API_URL` | `http://localhost:5173` / `http://localhost:5000` | URLs & CORS origin list |
| Backend + Worker | `DOCUMENT_WORKER_URL`, `WORKER_SHARED_SECRET` | `http://127.0.0.1:8001` + shared hex secret | Express → Python worker auth |
| Backend | `EMAIL_PROVIDER`, `BREVO_API_KEY`, `RESEND_API_KEY` | `auto`, `<api-key>`, `<api-key>` | Port-443 HTTPS email (required on Render Free) |
| Backend | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | `smtp.gmail.com`, `587`, `<user>`, `<app-pass>`, `<from>` | Local dev SMTP & sender address |
| Backend | `GEMINI_API_KEY`, `GEMINI_MODEL` | `<key>`, `gemini-3.5-flash-lite` | Backend Gemini AI integration |
| Backend | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Google Cloud OAuth web credentials | Google OAuth PKCE flow |
| Backend | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | `rzp_test_...`, `<secret>`, `<webhook-secret>` | Razorpay Test Mode & webhooks |
| Backend | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | `<cloud>`, `<key>`, `<secret>` | Public media storage (optional) |
| Backend | `MAX_UPLOAD_SIZE_MB`, `WORKER_TIMEOUT_MS` | `5`, `65000` | 5 MB upload cap & wake timeout |
| Frontend | `VITE_API_URL`, `VITE_APP_URL`, `VITE_APP_NAME` | `http://localhost:5000/api/v1`, `http://localhost:5173`, `ALP Tools` | Public browser build vars |
| Frontend | `VITE_GOOGLE_CLIENT_ID`, `VITE_RAZORPAY_KEY_ID`, `VITE_ANALYTICS_ID` | Public IDs only (`rzp_test_...`, optional `G-...`) | Never store secrets in `VITE_*` |

### 3. External Service Setup Notes
- **MongoDB Atlas (M0):** Create a database-scoped `readWrite` user (`alp_tools`) and configure network access. TTL indexes automatically prune expired `Session`, `VerificationToken`, `ToolUsage` (90 days), and `PaymentWebhookEvent` (180 days) records.
- **Google OAuth:** Set Authorized JavaScript Origins to `APP_URL` and Authorized Redirect URI to `{API_URL}/api/v1/auth/google/callback`.
- **Brevo Email (for Render Free):** Render Free blocks outbound SMTP ports (`25/465/587`). Set `EMAIL_PROVIDER=auto`, add a free `BREVO_API_KEY`, and set `SMTP_FROM` to your Brevo-verified sender email. Keep Gmail SMTP for local dev.
- **Gemini AI:** Set `GEMINI_API_KEY` from Google AI Studio and `GEMINI_MODEL=gemini-3.5-flash-lite`. Never expose keys to `client/`.
- **Cloudinary:** Optional credentials for approved public assets.
- **Razorpay (Test Mode Only):** Use `rzp_test_` keys and register webhook `POST {API_URL}/api/v1/webhooks/razorpay` for `payment.captured`, `payment.failed`, `subscription.activated`, `subscription.charged`, and `subscription.cancelled`. Keep live payments disabled until policies are approved.

### 4. Start Locally
```bash
# Terminal 1 — Start frontend & Express API
npm run dev

# Terminal 2 — Start Python document/image worker
cd workers/document-processor
uvicorn app.main:app --host 127.0.0.1 --port 8001

# Or run API + Worker together via Docker Compose
docker compose up --build
```

### 5. Create Initial Super Admin & Enroll Mandatory MFA
```bash
node server/scripts/createSuperAdmin.js
```
1. Sign in at `/login` (`http://localhost:5173/login`).
2. You are redirected to `/dashboard/security` to enroll TOTP MFA.
3. Click **Set Up Authenticator MFA**, scan/enter the secret into your authenticator app, verify a 6-digit code, and save your 8 one-time recovery codes.
4. Re-login via `/login`, complete Two-Factor Verification, and open `/admin`.

---

## Available npm Scripts & Testing

```bash
npm run dev          # Run Express API (:5000) and Vite frontend (:5173)
npm run setup:env    # Interactive secret & .env setup wizard
npm run lint         # ESLint across server and client workspaces
npm test             # Copies OCR assets (pretest) + runs server (50 tests) & client (66 tests)
npm run build        # Copies OCR assets + generates sitemap.xml (78 URLs) + Vite bundle
npm audit --omit=dev # Production dependency security audit
```

Python worker tests:
```bash
python -m pytest workers/document-processor/tests/test_worker.py -v
```

### Continuous Integration (`.github/workflows/ci.yml`)
On push/PR to `main`, GitHub Actions runs on `ubuntu-latest` with Node `22`:
`npm ci` → `npm run lint` → `npm test` → `npm run build` → `npm audit --omit=dev --audit-level=high`.

---

## Free-Tier Deployment & Limitations

Current production deployment mapping (`render.yaml` & `vercel.json`):
- **Frontend:** Vercel Hobby (`https://alp-tools.vercel.app/`) — `npm ci` → `npm run build` (`client/dist`). *Restriction: Vercel Hobby forbids commercial monetization; switch to Cloudflare Pages Free, Netlify Free (`client/public/_headers` & `_redirects` included), or Vercel Pro before enabling paid plans.*
- **Backend API:** Render Free Web Service (`https://alp-tools-api.onrender.com`), Root `.`, Build `npm ci --omit=dev --workspace=server --workspace=packages/shared`, Start `npm run start --workspace=server`, Health `/api/v1/health`.
- **Document Worker:** Render Free Docker Web Service (`https://alp-tools-worker.onrender.com`), Context `workers/document-processor`, Health `/health`.
- **Key Free-Tier Limits:**
  - **5 MB Upload Cap** across file tools and worker (`MAX_UPLOAD_SIZE_MB=5`, `WORKER_MAX_FILE_MB=5`).
  - **512 MB Worker RAM:** Optimized with `enable_cpu_mem_arena=False`, `intra_op=1`, `MALLOC_ARENA_MAX=2`, `WORKER_MAX_IMAGE_DIM=3072`, `WORKER_MAX_CONCURRENT_JOBS=2`, `WORKER_MAX_QUEUED_JOBS=2`, measuring `116.3 MB` steady / `378.3 MB` peak RSS in local tests.
  - **Cold Starts:** Render Free services sleep after 15 minutes of inactivity (`~30–60s` initial wake delay).
  - **Ghostscript Disabled:** `ENABLE_GS_COMPRESSION=false` avoids AGPL licensing requirements; PDF compression uses `pypdf` + `Pillow`.
  - **Cross-Origin Refresh Cookies:** Cross-site cookies between `.vercel.app` and `.onrender.com` rely on `SameSite=None; Secure`, which browsers like Safari ITP may restrict unless proxied same-origin.

---

## Known Limitations & Roadmap

- **Current Limitations:** Draft legal policies awaiting owner sign-off; live Razorpay checkout paused (Test Mode only); `RAZORPAY_WEBHOOK_SECRET`, Google Analytics (`VITE_ANALYTICS_ID`), Google Search Console, and `SENTRY_DSN` remain unconfigured/unverified in production.
- **Planned Next Priorities:** Complete live production smoke tests across all 56 tools on the deployed URLs, verify Google Search Console / Google Analytics / Sentry, configure a custom domain and dedicated ALP Tools social accounts, expand AI capabilities, and migrate to commercial-compliant hosting before enabling live paid billing.

---

## Founder & Developer

Founded & developed by **Awadh Lal** in India (`December 31, 2026`).

- **GitHub:** https://github.com/awadhlal
- **LinkedIn:** https://linkedin.com/in/awadhlal
- **YouTube:** https://youtube.com/@awadh_patel_alp
- **Instagram:** https://instagram.com/awadhpatel76
- **Facebook:** https://www.facebook.com/awadh.patel.singh.76
- **X (Twitter):** https://x.com/AwadhLalPatel
- **WhatsApp:** https://wa.me/916202340366
- **Email:** awadhpatel177@gmail.com

*(Official ALP Tools brand social media handles are separate from personal founder profiles and can be configured dynamically from `/admin/settings`.)*

---

## Contributions & License

- **Contributions:** Issues and suggestions can be submitted on [GitHub Issues](https://github.com/AwadhLal/alp-tools/issues) or via [https://alp-tools.vercel.app/contact](https://alp-tools.vercel.app/contact).
- **License:** No open-source `LICENSE` file is currently included in this repository (`package.json` is `"private": true`). All rights reserved by Awadh Lal unless an explicit license is added.
