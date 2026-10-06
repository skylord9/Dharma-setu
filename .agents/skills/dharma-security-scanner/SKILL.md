---
name: dharma-security-scanner
description: Audits and verifies the Dharma Setu application against security standards (#19-54), including server-side price verification, JWT algorithm integrity, SSRF protection, prompt injection defenses, authentication edge cases, and automated vulnerability scanning.
---

# 🛡️ Dharma Security Scanner Skill

Use this skill whenever auditing, testing, or verifying the security posture of the Dharma Setu codebase.

## Quick Run commands

```bash
# 1. Run full test suite including security edge cases and fixes
npm test

# 2. Run dedicated security test cases
node --env-file=.env --test backend/tests/security*.test.js

# 3. Check for dependency vulnerabilities
npm audit

# 4. Run automated static security checks
node .agents/skills/dharma-security-scanner/scripts/scan.js
```

---

## 🔐 Core Security Checkpoints

### 1. Server-Side Price Verification (Checks #32, #14)
- **Rule:** Never trust `req.body.cost` submitted by the client.
- **Location:** `backend/services/bookingService.js` and `backend/services/paymentService.js`.
- **Validation:** Always verify prices against the catalog (`poojas`, `temples`, `yatras`, `products`).
- **Test:** Verify `backend/tests/security_fixes.test.js` rejects tampered prices (`cost: 0`).

### 2. JWT Algorithm Locking & Revocation (Checks #25, #26)
- **Rule:** Explicitly enforce `algorithms: ['HS256']` on every `jwt.verify` call.
- **Location:** `backend/routes/middleware/auth.js`, `backend/services/authService.js`, `backend/routes/ai.js`.
- **Token Rotation:** Refresh tokens must be rotated on every use; replayed refresh tokens must be blocked.
- **Revocation:** Logout requests must revoke tokens via `authService.logout(token)`.

### 3. Prompt Injection & AI Safety (Checks #39, #40)
- **Rule:** Filter user input through `aiSecurityService.js` before sending to Gemini.
- **Checks:** 11 jailbreak patterns, Aadhaar/PAN/credit-card PII redaction, RAG sanitization, output leak filtering.
- **Test:** `backend/tests/ai_security.test.js`.

### 4. SSRF & Webhook Signing (Checks #23, #31)
- **Rule:** Outbound webhooks must only target public `https://` URLs, blocking localhost (`127.0.0.1`), cloud metadata (`169.254.169.254`), and private subnets (`10.x`, `172.16-31.x`, `192.168.x`).
- **Signature:** Payloads must include `X-Signature: HMAC-SHA256(payload, secret)`.

### 5. Access Control & Authorization (Checks #33, #45)
- **Rule:** Admin endpoints must be guarded with `authenticate` + `authorize(['admin'])`.
- **Sensitive endpoints:** `/api/metrics`, `/api/admin/*`.
- **Ownership check (IDOR):** Devotees may only query or cancel their own bookings/chats.
