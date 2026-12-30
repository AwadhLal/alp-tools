# ALP Tools — Integration Test & Verification Report

**Test Date**: December 29, 2026  
**Scope**: Worker Pytest + Server Vitest + Client Vitest + Live 3-Tier Browser E2E Verification (`:8009` Worker → `:5009` Express → `:5179` Vite Chrome)

---

## 1. Local Real Processing & Automated Suites (Observed Passing)

### A. Python Document & AI-Image Worker (`pytest`)
Command: `python -m pytest workers/document-processor/tests/test_worker.py -v`
- `test_health_and_auth_enforcement`: **PASSED** (verifies `/health` engines + `401` on missing `X-Worker-Secret`)
- `test_compress_pdf_and_invalid_input`: **PASSED** (real image-heavy PDF compressed `X-Processed-Size < X-Original-Size`; rejects invalid `.txt` with `400`)
- `test_protect_and_unlock_pdf_roundtrip`: **PASSED** (AES-256 encryption verified via `PdfReader.is_encrypted`, wrong password rejected with `0` & HTTP `400`, unlocked PDF verified unencrypted)
- `test_u2netp_background_removal_alpha_channel`: **PASSED** (real `u2netp.onnx` inference → `RGBA` PNG with transparent backdrop `alpha < 50` vs opaque foreground `alpha > 180`)

### B. Live 3-Tier Browser End-to-End Tests (`verify-all-new-tools.mjs` in Headless Chrome)
- **Compress PDF (`/tools/pdf/compress-pdf`)**: **PASSED** (`200 OK`, downloaded `compressed-plain.pdf`, `906` bytes, `%PDF-` signature verified)
- **Protect PDF (`/tools/pdf/protect-pdf`)**: **PASSED** (`200 OK`, downloaded `protected-plain.pdf`, `1,628` bytes, AES-256 encrypted)
- **Unlock PDF (`/tools/pdf/unlock-pdf`)**: **PASSED** (`400 INVALID_PDF_PASSWORD` rejected wrong password → `200 OK` unlocked with valid password → downloaded `unlocked-protected.pdf`, `870` bytes, reopened cleanly with `pdf-lib`)
- **Background Remover (`/tools/image/background-remover`)**: **PASSED** (`200 OK`, `u2netp-onnx`, downloaded `subject-nobg.png`, `6,546` bytes, PNG IHDR `colorType: 6` RGBA alpha channel verified)
- **Image to Text OCR (`/tools/image/image-to-text`)**: **PASSED** (locally hosted `/ocr/` WASM + `eng.traineddata.gz`, extracted `"ALP 2026"` cleanly, downloaded `ocr-output.txt`)
- **Integrations Status (`/status`)**: **PASSED** (`documentWorker`, `backgroundRemover`, and `ocrAssets` all reported `healthy` dynamically)

### C. Node.js Server & React Client Suites (`npm test`, `npm run lint`, `npm run build`, `npm audit`)
- **Server Vitest**: **9 test files, 43/43 tests passed** (`health`, `mfa`, `catalog`, `billing`, `admin`, `processing`, `auth`, `business`, `ai` [mocked Gemini], Razorpay [mocked HMAC/webhook]).
- **Client Vitest**: **10 test files, 52/52 tests passed** (`95/95` automated JS tests passed).
- **ESLint**: **0 errors**.
- **Vite Production Build**: Generated `sitemap.xml` (`68` URLs) and built `dist/` (`2,409` modules) in `14.03s`.
- **Production Audit (`npm audit --omit=dev`)**: **`found 0 vulnerabilities`**.

---

## 2. External Provider Staging Integrations (Gated Pending Owner Credentials)

The following integrations have complete backend/frontend code, startup validation, health probes, and mocked unit tests, but **have NOT been tested live** because external credentials are unset in this environment:

| Integration | Blocker Credentials / Action Needed | Status |
|---|---|---|
| **MongoDB Atlas (Staging)** | `MONGODB_URI`, 32-byte `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` | **Not live-tested** (`not_configured`) |
| **Gemini AI (8 AI Tools)** | `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.5-flash` | **Disabled until live-tested** (`not_configured`) |
| **SMTP Transactional Email** | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | **Not live-tested** (`not_configured`) |
| **Google OAuth PKCE** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `VITE_GOOGLE_CLIENT_ID` | **Not live-tested** (`not_configured`) |
| **Razorpay Test Checkout** | `RAZORPAY_KEY_ID=rzp_test_*`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `VITE_RAZORPAY_KEY_ID` | **Not live-tested** (`not_configured`) |
