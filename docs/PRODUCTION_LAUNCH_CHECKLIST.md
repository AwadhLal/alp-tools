# ALP Tools — Production Launch & Owner Approval Checklist

## 1. Security, Worker & Tool Readiness (Completed)
- [x] Eliminate all production dependency vulnerabilities (`npm audit --omit=dev` → `0` vulnerabilities)
- [x] Enforce `>=32`-byte `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` in production (`server/src/config/env.js`)
- [x] Implement mandatory RFC 6238 TOTP MFA (`AES-256-GCM` secrets, recovery codes, replay prevention, `requireAdminMfa` middleware)
- [x] Build & test isolated worker (`workers/document-processor/`) for `Compress PDF`, `Protect PDF`, `Unlock PDF`, and `u2netp.onnx` `Background Remover`
- [x] Host offline `tesseract.js` OCR worker, WASM, and `eng`/`hin` traineddata in `client/public/ocr/` and verify real text extraction
- [x] Implement interactive `npm run setup:env` wizard (`scripts/setup-env.mjs`) and isolated `docker-compose.yml`

## 2. Pending Owner & Legal Approvals (Required Before Public Paid Launch)
- [ ] Approve operator / business legal name, registered address, and governing jurisdiction
- [ ] Confirm official customer support email for `ContactPage` and `LegalPages.jsx`
- [ ] Approve final subscription prices (`Pro: ₹99/mo`, `Business: ₹299/mo`), billing cycle, and Refund Policy rules
- [ ] Sign off on final Privacy Policy, Terms & Conditions, Cookie Policy, and Tool Disclaimers (`client/src/pages/LegalPages.jsx`) and remove draft notice cards

## 3. Staging Credentials & Live Integration Verification Required From Owner
- [ ] **MongoDB Atlas + Auth/Business/Admin Verification**: Supply staging `MONGODB_URI` via `npm run setup:env`, run `node server/scripts/createSuperAdmin.js`, enroll Admin TOTP MFA, and run live authenticated Playwright verification on `/dashboard/*`, `/business/*`, and `/admin/*`
- [ ] **Gemini AI (Remaining 8 AI Tools)**: Supply `GEMINI_API_KEY`, verify all `8` `/api/v1/ai/*` endpoints live, then switch `ai-*` tools to `active` in `packages/shared/src/tool-definitions/registry.js`
- [ ] **SMTP Transactional Email**: Supply `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` and verify real email delivery
- [ ] **Google OAuth**: Supply `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `VITE_GOOGLE_CLIENT_ID` and verify OAuth sign-in & account linking
- [ ] **Razorpay Checkout**: Supply `RAZORPAY_KEY_ID` (`rzp_test_*`), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `VITE_RAZORPAY_KEY_ID` and verify test checkout & webhooks prior to merchant live activation
- [ ] **Worker Hosting (`>= 1 GB` RAM)**: Deploy `workers/document-processor/Dockerfile` privately and configure `DOCUMENT_WORKER_URL` + `WORKER_SHARED_SECRET`
- [ ] **Google AdSense**: Configure verified `slotId` entries after domain approval
