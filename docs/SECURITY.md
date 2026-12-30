# ALP Tools — Security & Privacy Boundaries

## 1. Core Security Principles
- **Least Privilege & Zero Trust**: Server endpoints enforce authentication, role checks (`USER`, `ADMIN`, `SUPER_ADMIN`), and resource ownership on every request.
- **Privacy-First Processing**: Client-side tools never transmit user files or sensitive inputs (passwords, JWTs, documents) to the backend.
- **No Secret Exposure**: Backend secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `GEMINI_API_KEY`, `RAZORPAY_KEY_SECRET`, etc.) are validated on server startup and never bundled into `client/`.

## 2. HTTP & Application Security (Phase 1+)
- `helmet` security headers with strict Content Security Policy (CSP).
- Strict CORS origin allowlist (`CLIENT_URL`).
- Global and route-specific rate limiting (`express-rate-limit`).
- Request body size limits (`express.json({ limit: '1mb' })`).
- Zod request validation on params, query, and body.
- Structured logging with Pino and sensitive field redaction (`authorization`, `cookie`, `password`, `token`).
- Consistent error responses without leaking stack traces in production.

## 3. Authentication, Session & Administrator MFA Security
- Passwords hashed with `bcrypt` (cost factor 12 in production).
- Short-lived JWT access tokens + rotating refresh tokens stored in `Secure`, `HttpOnly`, `SameSite=Lax` cookies with token-family reuse detection.
- Only hashed refresh tokens stored in MongoDB `Session` collection.
- CSRF protection (`X-Requested-With: XMLHttpRequest`) on cookie-authenticated endpoints.
- Atomic one-time verification & password reset tokens with TTL indexes.
- **Mandatory TOTP MFA for `ADMIN` and `SUPER_ADMIN`**: RFC 6238 6-digit TOTP with AES-256-GCM encrypted secret storage, replay prevention (`mfaLastUsedStep`), 8 SHA-256 hashed one-time recovery codes, and server-side `requireAdminMfa` enforcement on all `/api/v1/admin/*` endpoints.

## 4. File Upload & Processing Security (Phase 5+)
- Validate MIME types via magic-byte signatures, not extensions alone.
- Random temporary filenames; strict path traversal prevention.
- Maximum file size, page count, and pixel dimension limits.
- Isolated worker execution with CPU/memory/timeout limits and no shell interpolation of user input.
- Scheduled cleanup of temporary files.
