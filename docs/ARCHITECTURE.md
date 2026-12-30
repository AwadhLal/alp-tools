# ALP Tools — System Architecture

## 1. Overview
ALP Tools is a privacy-first, modular digital utility SaaS platform built as an npm workspaces monorepo (`client`, `server`, `packages/shared`).

## 2. Architectural Principles
- **Privacy-First Hybrid Processing**: Operations that can run securely in the browser (image compression/resizing/cropping, PDF merge/split, QR generation, calculators, formatters, encoders, password/UUID generation) execute 100% locally via Web APIs and Web Workers. User files are never uploaded to the server for local tools.
- **Explicit Processing Transparency**: Every tool page displays its processing mode (`Processed locally in your browser` or `Requires secure server processing`).
- **Central Tool Registry**: `@alp-tools/shared` acts as the single source of truth for tool metadata, categories, limits, SEO fields, and availability. Frontend components are mapped statically and lazy-loaded per route.
- **No Fake/Stubbed Functionality**: Tools remain marked `NOT_STARTED` / disabled in the registry until implemented and tested. Only `active` tools appear as available.

## 3. Monorepo Layout
```text
alp-tools/
├── client/           # React + Vite + Tailwind + shadcn/ui + i18next + TanStack Query + Zustand
├── server/           # Node.js + Express + Mongoose + Pino + Helmet + Zod + Vitest/Supertest
├── packages/shared/  # Shared tool definitions, categories, constants, and validation schemas
├── workers/          # Isolated document processing workers (Phase 5+)
└── docs/             # Architecture, API, Database, Security, Deployment, Tools, Progress
```

## 4. Data & Request Flow
1. **Client-Side Tool Flow**:
   User → React UI → Static Lazy Tool Component → Browser Engine / Web Worker → Local Blob Download / Copy (zero file upload).
2. **Server-Side / Auth / Business / AI Flow**:
   User → React UI → Express `/api/v1/*` → Validation (Zod) → Auth/Rate-Limit Middleware → Service Layer → MongoDB Atlas / External Provider.
3. **Advanced Document Processing Flow (Phase 5+)**:
   User → Express Upload (Multer) → Validation (magic bytes + limits) → Isolated Worker → Temporary Output → Signed Download → Scheduled Cleanup.

## 5. Implementation Phases
- **Phase 0**: Planning, architecture, tool inventory, security & DB design, `DEVELOPMENT_PROGRESS.md`.
- **Phase 1**: Monorepo, Express backend foundation, MongoDB connection, React Vite frontend, Tailwind/shadcn UI, layouts, Homepage, Category pages, Tool registry, Search, Dark mode, Error pages.
- **Phase 2**: Working MVP (10 core tools: Image Compressor, Image Resizer, Merge PDF, Split PDF, JPG to PDF, QR Code Generator, Age Calculator, CGPA Calculator, JSON Formatter, Password Generator).
- **Phase 3**: Authentication (JWT + HttpOnly rotating refresh tokens, Google OAuth, email verification, password reset) & User Dashboard.
- **Phase 4**: Admin Dashboard, Real Analytics, Blog, SEO prerendering, Sitemap, `robots.txt`, Legal pages, PWA.
- **Phase 5**: Remaining non-AI PDF, Image, Student, Developer, and Utility tools.
- **Phase 6**: Business Workspace (Invoices, Quotations, Customers, Expenses, Udhaar Ledger, Reports).
- **Phase 7**: AI Tools via Gemini API (backend-only keys, quotas, prompt-injection safeguards).
- **Phase 8**: Monetization (Razorpay test mode, webhooks, subscriptions, entitlements, AdSense).
- **Phase 9**: Production hardening, E2E Playwright tests, security/accessibility/performance audits, deployment.
