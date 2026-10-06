# Dharma Setu Workspace Engineering & Security Rules

All coding agents working on the Dharma Setu project must adhere to the following rules:

## 1. Financial & Transaction Integrity
- **Never trust client-submitted costs:** All booking amounts (`pooja`, `darshan`, `yatra`, `mart`) must be looked up or verified against the database catalog server-side in `bookingService.js` and `paymentService.js`.
- **Payment Signatures:** All payment verifications must use constant-time HMAC-SHA256 comparison (`crypto.timingSafeEqual` with matching buffer length checks).

## 2. Authentication & Authorization
- **JWT Algorithm:** Always specify `{ algorithms: ['HS256'] }` when verifying JWTs and `{ algorithm: 'HS256' }` when signing tokens.
- **Token Invalidation:** Always check `isTokenRevoked(decoded.jti)` in authentication middleware.
- **Admin Endpoints:** Must always be protected by both `authenticate` and `authorize(['admin'])`.
- **Ownership (IDOR):** Devotees must only be allowed to view/cancel/modify their own records.

## 3. Input Validation & Mass-Assignment
- **Joi Schemas:** Never use `.unknown(true)` on user-facing request bodies. Always define explicit field allowlists.
- **XSS & HTML Sanitization:** Filter all user-generated strings through DOMPurify or regex entity encoding before storage or echoing.

## 4. AI & LLM Protection
- **Prompt Injection:** All inputs to Gemini must pass through `aiSecurityService.js` jailbreak and PII detection filters before invocation.

## 5. Verification
- Before completing any task, run `npm test` and `npm run typecheck` to verify that zero regressions have been introduced.
