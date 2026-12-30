# ALP Tools

**One Platform. Every Digital Need.**  
Founded by Awadh Lal.

ALP Tools is a privacy-first, modular digital utility SaaS platform built as a monorepo (`client`, `server`, `packages/shared`, `workers/document-processor`).

## Documentation
- [System Architecture](docs/ARCHITECTURE.md)
- [Complete 56-Tool Implementation Matrix](docs/TOOL_IMPLEMENTATION_MATRIX.md)
- [Environment Configuration Guide](docs/ENVIRONMENT_SETUP.md)
- [Isolated Worker Setup (Docker & Windows)](docs/WORKER_SETUP.md)
- [REST API Reference](docs/API.md)
- [Database Schema Design](docs/DATABASE.md)
- [Security & Privacy Boundaries](docs/SECURITY.md)
- [Deployment & Recovery Guide](docs/DEPLOYMENT.md)
- [Hosting Resource & Cost Estimate](docs/HOSTING_COST_ESTIMATE.md)
- [Integration Test Report](docs/INTEGRATION_TEST_REPORT.md)
- [Final Production Audit](docs/FINAL_PRODUCTION_AUDIT.md)
- [Production Launch Checklist](docs/PRODUCTION_LAUNCH_CHECKLIST.md)

## Implemented Features
- **48 Active Tools Across 6 Categories** (`PDF 8/8`, `Image 8/8`, `Student 8/8`, `Developer 8/8`, `Daily Utility 8/8`, `Business 8/8`), plus **8 Implemented AI Tools** (`0/8` active until `GEMINI_API_KEY` is configured and live-verified).
- **Isolated PDF & AI-Image Worker (`workers/document-processor`)**: FastAPI worker with `qpdf`/`pypdf` AES-256 PDF protection & unlock, PDF compression presets, `onnxruntime` + `u2netp.onnx` transparent PNG background removal, concurrency/timeout/size caps, temporary folder cleanup, and internal secret auth.
- **Offline Browser OCR**: Locally hosted `tesseract.js` worker, WASM runtime, and English/Hindi `tessdata_fast` models in `client/public/ocr/`.
- **Authentication, Admin MFA & User Dashboard**: JWT access + rotating HttpOnly refresh cookies, CSRF protection, RFC 6238 TOTP MFA (`AES-256-GCM` + recovery codes) enforced on `/api/v1/admin/*`, Google OAuth PKCE, email verification, password reset, session revocation, favorites, history, and JSON data export.
- **Business Workspace & Monetization Layer**: Customers, decimal-safe Invoices/Quotations, Expenses, Udhaar Ledger (with immutable reversal entries), Razorpay HMAC verification, and Gemini AI service with per-plan quotas.

## Quick Start
```bash
npm install
npm run setup:env   # Interactive environment setup wizard (server/.env & client/.env)
npm run dev         # Backend on :5000, Frontend on :5173
npm test            # Run server (43 tests) & client (52 tests) Vitest suites
npm run lint        # Lint server & client
npm run build       # Generate sitemap.xml (68 URLs) + Vite production bundle
```

### Start Isolated Worker (Local Windows or Docker)
```bash
# Local Python worker:
cd workers/document-processor && python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
# Or Docker Compose (Linux / Windows Docker Desktop):
docker compose up --build
```

## Create Initial Super Admin
```bash
node server/scripts/createSuperAdmin.js
```
