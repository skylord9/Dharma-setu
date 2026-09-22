# 🧪 Dharma Setu — Comprehensive Testing Suite Guide

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Technical — Quality Assurance & Testing

---

## 1. Overview & Quality Philosophy

This document defines the complete testing methodology and quality assurance framework for **Dharma Setu**. It encompasses 10 distinct testing domains designed to guarantee software correctness, performance, security, accessibility, and AI accuracy.

---

## 2. The 10-Tier Testing Framework

```
                             ┌───────────────────────────────┐
                             │       10. AI EVALUATION       │
                             ├───────────────────────────────┤
                             │      9. REGRESSION SUITE      │
                             ├───────────────────────────────┤
                             │      8. UI & E2E TESTING      │
                             ├───────────────────────────────┤
                             │    7. LOAD & STRESS TESTING   │
                             ├───────────────────────────────┤
                             │   6. PENETRATION TESTING      │
                             ├───────────────────────────────┤
                             │     5. SECURITY SCANNING      │
                             ├───────────────────────────────┤
                             │       4. API TESTING          │
                             ├───────────────────────────────┤
                             │     3. INTEGRATION TESTS      │
                             ├───────────────────────────────┤
                             │       2. UNIT TESTING         │
                             ├───────────────────────────────┤
                             │    1. STATIC TYPE CHECKING    │
                             └───────────────────────────────┘
```

---

## 3. Detailed Testing Domains

### 3.1 Tier 1: Static Type & Code Analysis

TypeScript strict mode and linter rules validate code before runtime.

- **Command**: `npm run typecheck` (`tsc -p frontend/tsconfig.json --noEmit`)
- **Coverage**: 100% type coverage across 1000+ lines of TypeScript definitions (`types.ts`).

---

### 3.2 Tier 2: Unit Testing

Unit tests isolate individual functions, services, and utility algorithms.

- **Test Runner**: Node.js native test runner (`node --test`)
- **Primary Targets**: `authService`, `bookingService`, `growthService`, `proofOfSankalpaEngine`, `karmicPathEngine`.
- **Command**: `npm run test`

```javascript
// Sample Unit Test: Proof-of-Sankalpa Spatial Penalty
import test from 'node.test';
import assert from 'node:assert';
import { verifyExecution } from '../frontend/src/services/proofOfSankalpaEngine.ts';

test('Spatial penalty increases with distance from Garbhagriha', () => {
    const sanctum = { lat: 30.7352, lng: 79.0669 };
    const nearExec = { coordinates: { lat: 30.7353, lng: 79.0670 }, timestamp: new Date() };
    const farExec = { coordinates: { lat: 30.7450, lng: 79.0750 }, timestamp: new Date() };

    const scoreNear = verifyExecution(nearExec, sanctum, {});
    const scoreFar = verifyExecution(farExec, sanctum, {});

    assert.ok(scoreNear.trustScore > scoreFar.trustScore);
});
```

---

### 3.3 Tier 3: Integration Testing

Validates component interaction within the Express application stack (Routes → Middleware → Services → Repositories → Database Driver).

- **Location**: `backend/tests/system.test.js`
- **Scope**: User registration, login flow, DB persistence via dual-driver (`jsonDriver` / `pgDriver`).

---

### 3.4 Tier 4: API Testing

Automated verification of API contracts against [08_API_SPECIFICATION.md](./08_API_SPECIFICATION.md).

- **Tools**: Bruno / Postman CLI
- **Key Assertions**:
  - Response structure follows `{ success, data, message, timestamp }`
  - Correct HTTP status codes (200, 201, 400, 401, 403, 404, 429)
  - CORS and rate-limit headers present on responses

---

### 3.5 Tier 5: Automated Security Testing (SAST / DAST)

- **Dependency Audit**: `npm audit --audit-level=high` executed in CI/CD pipeline.
- **Static Analysis**: ESLint security plugin scans for XSS and dangerous regex patterns.
- **Sanitization Check**: Verifies `DOMPurify` and `sanitize.js` filter input payloads.

---

### 3.6 Tier 6: Penetration Testing

Simulated attacks conducted to uncover security flaws prior to release.

| Penetration Test | Objective | Target Component | Method |
|---|---|---|---|
| **SQL Injection (SQLi)** | Bypassing parameterized queries | Express route query params | Automated payload injection via OWASP ZAP |
| **Cross-Site Scripting (XSS)** | Executing malicious JS in victim browser | Community posts & chat room messages | Inject `<script>` and `onerror` vectors |
| **Broken Access Control (IDOR)** | Modifying another user's booking/sankalpa | `/api/bookings/:id/cancel` | Altering `userId` in token / params |
| **Authentication Bypass** | Forging JWT signatures | `/api/admin/*` endpoints | None-algorithm JWT attack, weak secret brute-force |

---

### 3.7 Tier 7: Load & Stress Testing

Evaluates system stability under expected and extreme traffic spikes during festival events.

- **Tool**: k6 / Autocannon
- **Profiles**:
  - **Load Test**: 1,000 concurrent users for 10 minutes (p95 < 500ms).
  - **Stress Test**: Ramp up to 10,000 concurrent users until failure to establish breaking threshold.
  - **Spike Test**: Sudden jump from 100 to 5,000 users in 30 seconds to evaluate auto-scaling responsiveness.

---

### 3.8 Tier 8: UI & E2E Testing

End-to-End browser tests simulating complete user journeys across responsive viewports.

- **Tool**: Playwright
- **Coverage**: 27 Views, 37 Modal dialogs, Mobile Floating Dock.

```typescript
// Sample Playwright E2E Test: Booking Flow
import { test, expect } from '@playwright/test';

test('Devotee can discover temple and book darshan', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('text=Temples');
    await page.click('text=Kedarnath Temple');
    await page.click('button:has-text("Book Darshan")');
    await page.selectOption('select[name="tier"]', 'VIP');
    await page.click('button:has-text("Confirm Booking")');
    await expect(page.locator('.modal-confirmation')).toBeVisible();
});
```

---

### 3.9 Tier 9: Regression Testing

Ensures new code additions do not break existing functionality.

- **CI Pipeline Command**: `npm run ci:check`
- **Execution**: Runs automatically on every Pull Request and main branch merge.

---

### 3.10 Tier 10: AI Evaluation & Benchmarking

Specialized testing domain for evaluating the accuracy, tone, and safety of AI Guru (`Gemini` + `Groq`) and the local scripture engine (`DharmaEngine`).

| Evaluation Aspect | Benchmark Target | Test Method |
|---|---|---|
| **Scripture Context Accuracy** | ≥ 95% relevant citation | Evaluate against a ground-truth dataset of 100 Vedic scripture queries |
| **Hallucination Rate** | < 2% fictitious verses | Automated cross-referencing against the local scripture database |
| **Dharmic Tone & Safety** | 100% respectful responses | Adversarial red-teaming with inappropriate/disrespectful prompts |
| **Offline Fuzzy Search Precision** | ≥ 90% top-3 recall | Verify English-to-Vedic synonym expansion accuracy across 80+ terms |

---

## 4. Continuous Integration Pipeline

```
Code Push / Pull Request
  │
  ├──► 1. Static Typecheck (npm run typecheck)
  ├──► 2. Dependency Audit (npm audit)
  ├──► 3. Unit & Integration Tests (npm run test)
  ├──► 4. Production Bundle Build (npm run build)
  └──► 5. Automated E2E Smoke Tests (Playwright)
```

---

## 5. Document Cross-References

- [11_TEST_PLAN.md](./11_TEST_PLAN.md) — Original QA plan and test execution steps
- [10_THREAT_MODEL.md](./10_THREAT_MODEL.md) — Security threat vectors to validate in Pen-Testing
- [17_MONITORING_GUIDE.md](./17_MONITORING_GUIDE.md) — Production error tracking correlation

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
