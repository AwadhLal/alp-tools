# ALP Tools — Database Schema Design (MongoDB / Mongoose)

All collections include `createdAt` and `updatedAt` timestamps where appropriate.

## Phase 1 Core Collections
- **Category**: `name`, `slug` (unique), `description`, `icon`, `displayOrder`, `isActive`
- **Tool**: `toolKey` (unique), `name`, `slug`, `categoryId` (ref Category), `description`, `processingMode` (`client|server|hybrid`), `accessLevel` (`free|pro|business`), `status` (`active|disabled|maintenance`), `featured`, `seoTitle`, `seoDescription`, `keywords`, `configuration`, `version`. Unique compound index on `(categoryId, slug)`.

## Planned Collections (Phases 3–8)
- **User**: normalized unique `email`, sparse unique `googleId`, `passwordHash` (never returned), `role` (`USER|ADMIN|SUPER_ADMIN`), `accountStatus`, `emailVerified`, `preferences`, `termsAcceptedAt`, `lastLoginAt`.
- **Session**: `userId`, `refreshTokenHash`, `tokenFamilyId`, `deviceLabel`, `expiresAt` (TTL), `revokedAt`, `lastUsedAt`.
- **VerificationToken**: `userId`, `tokenHash`, `purpose` (`EMAIL_VERIFICATION|PASSWORD_RESET`), `expiresAt` (TTL), `usedAt`.
- **Favorite**: `userId`, `toolId` (unique compound index).
- **ToolUsage**: `userId`, `anonymousSessionId`, `toolId`, `eventId` (unique/dedup), `processingMode`, `status`, `durationMs`, `errorCode`. (Never stores raw input/output.)
- **UsageQuota**: `userId`, `toolId`, `periodStart`, `periodEnd`, `usageCount`, `tokenUsage`.
- **ProcessingJob**: `userId`, `toolId`, `status`, `progress`, `inputReference`, `outputReference`, `errorCode`, `expiresAt`.
- **Subscription**, **Payment**, **PaymentWebhookEvent** (unique `(provider, eventId)`).
- **Resume**, **StudyTask**.
- **Customer**, **Invoice** (unique `(userId, invoiceNumber)`), **Quotation**, **Expense**, **LedgerEntry**.
- **Notification**, **BlogPost**, **Feedback**, **ContactMessage**, **Advertisement**, **AuditLog**, **SiteSetting**.
