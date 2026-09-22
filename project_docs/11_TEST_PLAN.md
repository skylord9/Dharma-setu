# ✅ Dharma Setu — Test Plan

**Document Version**: 1.0.0  
**Date**: August 2026  
**Author**: Dharma Setu Engineering  
**Test Runner**: Node.js built-in test runner (`node --test`)

---

## 1. Test Strategy Overview

### 1.1 Testing Pyramid

```
              ┌──────────┐
              │   E2E    │  ← Browser-based user flows (planned)
             ┌┴──────────┴┐
             │ Integration │  ← API endpoint testing
            ┌┴────────────┴┐
            │  Unit Tests   │  ← Service/repository logic
           ┌┴──────────────┴┐
           │  Static Analysis│  ← TypeScript + ESLint
          └────────────────────┘
```

### 1.2 Test Coverage Targets

| Layer | Coverage Target | Current |
|---|---|---|
| **Static Analysis** (TypeScript) | 100% type coverage | ✅ Active |
| **Unit Tests** | 80% service logic | 🔄 In progress |
| **Integration Tests** | All API endpoints | 🔄 In progress |
| **E2E Tests** | Critical user flows | 📋 Planned |

---

## 2. Test Infrastructure

### 2.1 Tools

| Tool | Purpose | Configuration |
|---|---|---|
| `node --test` | Test runner (Node.js built-in) | `npm run test` → `node --test backend/tests/**/*.test.js` |
| TypeScript (`tsc`) | Static type checking | `npm run typecheck` → `tsc -p frontend/tsconfig.json --noEmit` |
| CI Pipeline | Automated checks | `npm run ci:check` → typecheck + build + test |

### 2.2 Test Files

| File | Type | Description |
|---|---|---|
| `backend/tests/smoke.test.js` | Smoke | Basic sanity check that server starts |
| `backend/tests/system.test.js` | Integration | System-level API endpoint tests |

### 2.3 CI Pipeline Command

```bash
npm run ci:check
# Executes:
#   1. npm run typecheck  — TypeScript compilation check (zero errors)
#   2. npm run build      — Vite production build (catches build errors)
#   3. npm run test        — Node.js test runner
```

---

## 3. Unit Test Plan

### 3.1 Authentication Service

| Test ID | Test Case | Input | Expected Output |
|---|---|---|---|
| UT-AUTH-01 | Register user with valid data | `{name, email, password}` | User created, token returned |
| UT-AUTH-02 | Register with duplicate email | Existing email | ConflictError thrown |
| UT-AUTH-03 | Register with short password | Password < 8 chars | ValidationError thrown |
| UT-AUTH-04 | Login with correct credentials | Valid email/password | Token pair returned |
| UT-AUTH-05 | Login with wrong password | Invalid password | AuthenticationError thrown |
| UT-AUTH-06 | Login with non-existent email | Unknown email | AuthenticationError thrown |
| UT-AUTH-07 | Verify valid JWT token | Valid token string | User object returned |
| UT-AUTH-08 | Verify expired JWT token | Expired token | TokenExpiredError thrown |
| UT-AUTH-09 | Refresh token with valid refresh token | Valid refresh token | New token pair returned |
| UT-AUTH-10 | Google login with valid credential | Valid Google ID token | User + tokens returned |

### 3.2 Booking Service

| Test ID | Test Case | Expected |
|---|---|---|
| UT-BOOK-01 | Create darshan booking | Booking record with status 'confirmed' |
| UT-BOOK-02 | Create pooja booking with pandit | Booking includes panditId and panditName |
| UT-BOOK-03 | Cancel existing booking | Status changes to 'cancelled', cancelledAt set |
| UT-BOOK-04 | Cancel already cancelled booking | Error thrown |
| UT-BOOK-05 | Cancel another user's booking | AuthorizationError thrown |
| UT-BOOK-06 | Get bookings for user | Returns only that user's bookings |

### 3.3 Growth Service

| Test ID | Test Case | Expected |
|---|---|---|
| UT-GROW-01 | Complete meditation task | Task marked complete, XP awarded |
| UT-GROW-02 | Complete all 5 daily tasks | All tasks complete, bonus XP |
| UT-GROW-03 | Complete task already done | No duplicate XP |
| UT-GROW-04 | Level up when XP exceeds threshold | Level incremented, new threshold calculated |
| UT-GROW-05 | Streak maintained (consecutive days) | Streak counter increases |
| UT-GROW-06 | Streak broken (skipped day) | Streak resets to 0 |

### 3.4 Sankalpa Service

| Test ID | Test Case | Expected |
|---|---|---|
| UT-SANK-01 | Create sankalpa with valid data | Sankalpa with unique UID, status 'pending' |
| UT-SANK-02 | Valid status transition: Pending → Accepted | Status updated |
| UT-SANK-03 | Invalid status transition: Pending → Completed | Error thrown |
| UT-SANK-04 | Upload proof for completed sankalpa | proof_video_url set, status → ProofUploaded |

### 3.5 Chat Service

| Test ID | Test Case | Expected |
|---|---|---|
| UT-CHAT-01 | Get all chat rooms | Returns room list with member counts |
| UT-CHAT-02 | Send message to valid room | Message created, room's last_active updated |
| UT-CHAT-03 | Send message to non-existent room | NotFoundError thrown |
| UT-CHAT-04 | Get messages for room | Returns chronological message list |

---

## 4. Integration Test Plan

### 4.1 API Endpoint Tests

| Test ID | Endpoint | Method | Test Case | Expected Status |
|---|---|---|---|---|
| IT-API-01 | `/api/health` | GET | Health check | 200 |
| IT-API-02 | `/api/ready` | GET | Readiness check | 200 |
| IT-API-03 | `/api/auth/register` | POST | Valid registration | 201 |
| IT-API-04 | `/api/auth/login` | POST | Valid login | 200 |
| IT-API-05 | `/api/auth/login` | POST | Invalid password | 401 |
| IT-API-06 | `/api/auth/verify` | GET | Valid token | 200 |
| IT-API-07 | `/api/auth/verify` | GET | No token | 401 |
| IT-API-08 | `/api/temples` | GET | List temples | 200 |
| IT-API-09 | `/api/poojas` | GET | List poojas | 200 |
| IT-API-10 | `/api/yatras` | GET | List yatras | 200 |
| IT-API-11 | `/api/books` | GET | List books | 200 |
| IT-API-12 | `/api/bookings` | POST | Create booking (authed) | 201 |
| IT-API-13 | `/api/bookings` | POST | Create booking (no auth) | 401 |
| IT-API-14 | `/api/admin/stats` | GET | Admin stats (authed admin) | 200 |
| IT-API-15 | `/api/admin/stats` | GET | Admin stats (non-admin) | 403 |
| IT-API-16 | `/api/posts` | GET | List posts | 200 |
| IT-API-17 | `/api/chats/rooms` | GET | List chat rooms | 200 |
| IT-API-18 | `/api/growth` | GET | Get growth (authed) | 200 |
| IT-API-19 | `/api/unknown` | GET | Non-existent endpoint | 404 |
| IT-API-20 | `/api/auth/register` | POST | Rate limit exceeded | 429 |

### 4.2 Security Tests

| Test ID | Test Case | Expected |
|---|---|---|
| IT-SEC-01 | Access admin endpoint without token | 401 Unauthorized |
| IT-SEC-02 | Access admin endpoint with user token | 403 Forbidden |
| IT-SEC-03 | SQL injection in search query | No SQL execution, safe response |
| IT-SEC-04 | XSS payload in post caption | Sanitized output, no script execution |
| IT-SEC-05 | Access restricted static file | 403 Forbidden |
| IT-SEC-06 | Oversized request body (>1MB) | 413 Payload Too Large |
| IT-SEC-07 | CORS request from unauthorized origin | CORS error |

---

## 5. Frontend Test Plan

### 5.1 TypeScript Type Safety

```bash
npm run typecheck
# tsc -p frontend/tsconfig.json --noEmit
# Must pass with 0 errors
```

Coverage: 1000+ lines of type definitions in `types.ts` ensure compile-time safety across all 136 components.

### 5.2 Build Verification

```bash
npm run build
# vite build frontend
# Must complete without errors
# Verifies: import resolution, asset bundling, code splitting
```

### 5.3 Component Test Plan (Future)

| Component | Test Cases |
|---|---|
| `LoginModal` | Render form, validate inputs, submit, Google login |
| `TempleCard` | Render with data, click handler, skeleton state |
| `BookingConfirmationModal` | Display booking details, QR code |
| `SlokaWidget` | Daily verse rotation, translation display |
| `GridView` | Render with various content types, pagination |
| `SearchView` | Search query, result grouping, empty state |
| `AdminDashboard` | Tab navigation, CRUD operations, role gate |

---

## 6. End-to-End Test Plan (Planned)

### 6.1 Critical User Flows

| Flow | Steps |
|---|---|
| **Registration → Login → Profile** | Register new user → Verify redirect → Login → View profile |
| **Temple Discovery → Booking** | Search temple → View detail → Book darshan → Confirm |
| **Pooja Booking** | Browse poojas → Select pooja → Choose temple/pandit → Book → Confirm |
| **Scripture Reading** | Navigate to Knowledge → Select book → Read chapter/verse |
| **AI Guru Chat** | Open AI Guru → Ask question → Receive response → Save insight |
| **Satsang Posting** | Navigate to Satsang → Create post → Like/comment on post |
| **Admin Content Management** | Login as admin → Add temple → Edit → Delete |
| **Language Switching** | Change language to Hindi → Verify all labels translated → Change back |
| **Gamification Flow** | Complete daily task → Verify XP increase → Check streak |

---

## 7. Performance Testing (Planned)

### 7.1 Load Test Scenarios

| Scenario | Users | Duration | Target |
|---|---|---|---|
| Normal load | 100 concurrent | 5 min | p95 < 500ms |
| Peak load | 1,000 concurrent | 10 min | p95 < 2s |
| Festival surge | 10,000 concurrent | 30 min | No 5xx errors |
| Database stress | 500 concurrent writes | 5 min | No deadlocks |

### 7.2 Frontend Performance

| Metric | Target | Tool |
|---|---|---|
| Lighthouse Performance | > 90 | Lighthouse CI |
| LCP (Largest Contentful Paint) | < 2.5s | Web Vitals |
| INP (Interaction to Next Paint) | < 200ms | Web Vitals |
| CLS (Cumulative Layout Shift) | < 0.1 | Web Vitals |
| Bundle Size (gzipped) | < 500KB initial | Vite analyze |

---

## 8. Test Data Management

### 8.1 Test Fixtures

- **JSON seed data**: `backend/database/*.json` provides baseline test data
- **Test users**: Pre-seeded admin and regular user accounts
- **Test temple data**: ~500 temples with varied attributes

### 8.2 Test Environment

| Environment | Database | AI APIs |
|---|---|---|
| Unit Tests | JSON file driver (in-memory) | Mocked |
| Integration Tests | JSON file driver or test PostgreSQL | Mocked |
| E2E Tests | Seeded PostgreSQL | Real (rate-limited) |

---

## 9. Test Execution

### 9.1 Commands

```bash
# Run all tests
npm run test

# Run with verbose output
node --test --test-reporter=spec backend/tests/**/*.test.js

# Run specific test file
node --test backend/tests/system.test.js

# Full CI pipeline
npm run ci:check

# Type checking only
npm run typecheck

# Build verification only
npm run build
```

### 9.2 CI/CD Integration

```yaml
# CI Pipeline Steps
1. Install dependencies: npm ci
2. Type check: npm run typecheck
3. Build: npm run build
4. Unit + Integration tests: npm run test
5. (Future) E2E tests: playwright test
6. (Future) Security audit: npm audit --audit-level=high
```

---

## 10. Document Cross-References

| Document | Relevance |
|---|---|
| [04_SRS.md](./04_SRS.md) | Requirements to verify |
| [08_API_SPECIFICATION.md](./08_API_SPECIFICATION.md) | API contracts to test |
| [10_THREAT_MODEL.md](./10_THREAT_MODEL.md) | Security test scenarios |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
