# ALP Tools — REST API Reference

Base URL: `/api/v1`

All responses follow:
- Success: `{ "success": true, "message": "...", "data": {} }`
- Error: `{ "success": false, "message": "...", "error": { "code": "...", "details": [] } }`

## Health & Catalog
- `GET /health` — Service liveness
- `GET /ready` — Database readiness (`503` when disconnected)
- `GET /categories` — Active tool categories
- `GET /tools` — Paginated active tools (`?category=&q=&page=&limit=`)
- `GET /tools/featured` — Featured active tools
- `GET /tools/popular` — Popular active tools
- `GET /tools/search` — Keyword search across active tools
- `GET /tools/:slug` — Tool metadata (`404` if disabled/not found)
- `POST /tools/:slug/usage` — Record anonymized tool usage event

## Authentication (`/auth/*`)
- `POST /auth/register` — Register account + send verification email
- `POST /auth/login` — Email/password login + HttpOnly rotating refresh cookie
- `POST /auth/refresh` — Rotate refresh token (`X-Requested-With: XMLHttpRequest` required)
- `POST /auth/logout`, `POST /auth/logout-all`
- `GET /auth/me` — Current authenticated user
- `POST /auth/verify-email`, `POST /auth/resend-verification`
- `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/change-password`
- `GET /auth/sessions`, `DELETE /auth/sessions/:id`
- `GET /auth/google`, `GET /auth/google/callback` — PKCE OAuth (`503` when unconfigured)

## User, Favorites & History
- `GET/PATCH /users/me`, `PATCH /users/me/preferences`, `GET /users/me/export`, `DELETE /users/me`
- `GET /favorites`, `POST/DELETE /favorites/:toolId`
- `GET/DELETE /history`, `DELETE /history/:id`
- `GET /notifications`

## Business Workspace (`/business/*`)
- `GET/POST /business/customers`, `PATCH/DELETE /business/customers/:id`
- `GET/POST /business/invoices`, `GET/PATCH /business/invoices/:id`, `POST /business/invoices/:id/issue`, `POST /business/invoices/:id/cancel`
- `GET/POST /business/quotations`, `PATCH /business/quotations/:id`, `POST /business/quotations/:id/convert`
- `GET/POST /business/expenses`, `PATCH/DELETE /business/expenses/:id`
- `GET/POST /business/ledger`, `POST /business/ledger/:id/reverse`
- `GET /business/reports`, `GET /business/reports/export` (CSV)

## AI Tools (`/ai/*`)
- `GET /ai/usage`
- `POST /ai/resume-analyzer`, `/ai/email-writer`, `/ai/summarizer`, `/ai/grammar-checker`, `/ai/application-writer`, `/ai/interview-assistant`, `/ai/translator`, `/ai/document-assistant` (`503` until `GEMINI_API_KEY` is set)

## Subscriptions, Payments & Public Content
- `GET /plans`, `GET /subscriptions/me`, `POST /subscriptions/cancel`
- `POST /payments/create-order`, `POST /payments/verify`, `GET /payments/history`
- `POST /webhooks/razorpay` (raw body HMAC verification)
- `GET /blog`, `GET /blog/:slug`, `POST /contact`, `POST /feedback`, `GET /site/public-settings`, `GET /site/ads`

## Admin (`/admin/*`, requires `ADMIN` or `SUPER_ADMIN`)
- `GET /admin/overview`, `GET /admin/analytics`, `GET /admin/system-health`, `GET /admin/audit-logs`
- `GET /admin/users`, `PATCH /admin/users/:id/status`, `PATCH /admin/users/:id/role` (`SUPER_ADMIN` only)
- `GET /admin/tools`, `GET /admin/categories`
- `GET /admin/blog`, `POST /admin/blog`, `PATCH/DELETE /admin/blog/:id`
- `GET/PATCH /admin/feedback`, `GET/PATCH /admin/contact`
- `GET/PATCH /admin/settings`, `GET /admin/payments`, `GET /admin/subscriptions`, `GET/PATCH /admin/advertisements/:id`
