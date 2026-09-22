# Architecture Design Document — Dharma Setu (Scale-Ready)

This document describes the current system architecture, identifies its architectural limitations, and proposes a modern, clean, and modular architecture pattern to upgrade Dharma Setu into a production-grade, highly maintainable, and robust digital platform.

---

## 1. Current System Overview

The Dharma Setu application is structured as a fullstack React client and an Express API server deployed inside a secure Cloud network environment.

```mermaid
graph TD
    Client[React Frontend] -->|HTTPS via Edge WAF & ALB| ExpressServer[Express API Server]
    ExpressServer -->|mTLS / Private Subnet| DatabaseDriver[Database Entrypoint db.js]
    DatabaseDriver -->|Local Dev| JSONDriver[JSON File Driver]
    DatabaseDriver -->|Production Isolated Subnet| PostgreSQLDriver[PostgreSQL RDS PG Driver]
    ExpressServer -->|VPC NAT Gateway| ExternalAI[Gemini & Groq AI Providers]
```

### Frontend Architecture
- **Framework**: React 19 (Single Page Application via `react-router-dom`).
- **Styling**: Tailwind CSS v4 coupled with theme-specific custom CSS variables (`index.css`).
- **Routing**: `AppRouter.tsx` utilizing route-level code splitting (`React.lazy`).
- **State Management**: Distributed state initialized in `App.tsx` via `useAppData` hook and passed down to child components via props (prop-drilling).

### Backend Architecture
- **Framework**: Express 5.
- **Routing**: Module-specific Express routers (`backend/routes/`).
- **Database Driver**: A unified collector interface (`backend/db/`) supporting two backends:
  - **Local Development**: Simple JSON files (`backend/database/*.json`).
  - **Production**: PostgreSQL driver (`pg`).
- **Business Logic**: Implemented directly within route handlers inside `backend/routes/`.
- **Database Access**: Generic collection repositories (`backend/repositories/index.js`) executing queries directly against the driver wrapper.

---

## 2. Identified Architectural Limitations

While the current setup works, it possesses several architectural limitations that hinder scalability, testability, and development velocity:

### A. Frontend: State Prop-Drilling
- **Problem**: Global domain states (such as active tasks, categorizations, custom yatra plans, and preferences) are stored in a monolith `useAppData` hook inside `App.tsx` and passed down through multiple layers of child components.
- **Consequence**: Tight coupling between parent and child components. It makes components hard to reuse, difficult to test in isolation, and results in redundant re-renders of intermediate components.

### B. Backend: Bloated Route Handlers (Lack of Service Layer)
- **Problem**: Express route controllers directly handle request parsing, schema validation, business logic calculations, password hashing, database repository queries, token signing, and response formatting.
- **Consequence**: Monolithic handlers are difficult to unit-test. If the database schema changes or the authentication provider switches, routes have to be rewritten entirely.

### C. Backend: Monolithic Repository
- **Problem**: All database repositories (users, posts, bookings, activity logs, user preferences) are stored in a single massive file (`backend/repositories/index.js`).
- **Consequence**: Heavy file import overhead, poor modularity, and difficult maintainability as schema entities grow.

---

## 3. Proposed Refactored Clean Architecture

To elevate Dharma Setu to the "best app" quality, we propose implementing a **Layered Clean Architecture** across both the frontend and backend.

```mermaid
graph TD
    subgraph Frontend [React Client]
        Components[UI Components] -->|Consume Hook| ContextProviders[Domain Context Providers]
        ContextProviders -->|Context State| AuthContext[AuthContext]
        ContextProviders -->|Context State| SpiritualJourneyContext[SpiritualJourneyContext]
        ContextProviders -->|Context State| YatraPlannerContext[YatraPlannerContext]
        ContextProviders -->|API Calls| APIService[apiService.ts]
    end
    subgraph Backend [Express API]
        APIRoutes[Route Controllers] -->|Request Validation| Middleware[Joi Schema Middleware]
        APIRoutes -->|Invoke| ServiceLayer[Domain Services]
        ServiceLayer -->|Domain Logic| AuthService[AuthService]
        ServiceLayer -->|Domain Logic| BookingService[BookingService]
        ServiceLayer -->|Domain Logic| YatraService[YatraService]
        ServiceLayer -->|Read/Write| Repositories[Separated Repository Layer]
        Repositories -->|Query| DBLayer[Database Driver]
    end
```

### Phase A: Frontend Refactoring (Specialized Domain Contexts)
1. **Decouple App.tsx**: Extract state properties from the monolithic hook and declare distinct, lightweight context providers:
   - **`AuthContext.tsx`** (Already implemented: user session, login, signup, token validation).
   - **`SpiritualJourneyContext.tsx`** (New: handles user tasks, achievements, daily streak counters, and dharma coins).
   - **`YatraPlannerContext.tsx`** (New: handles building custom itineraries, budgeting, and yatra plans).
2. **Custom Hooks**: Create clean consumer hooks (e.g., `useSpiritualJourney()`, `useYatraPlanner()`) so that sub-components can access local domains immediately without prop-drilling.

### Phase B: Backend Refactoring (Layered Service-Repository Pattern)
1. **Domain Service Layer**:
   - Extract all business logic from route handlers into dedicated service classes under a new `backend/services/` folder (e.g., `authService.js`, `bookingService.js`, `yatraService.js`).
   - The route handler should focus solely on extracting input from HTTP requests (`req.params`, `req.body`), calling the service layer, and returning the formatted JSON response.
2. **Separated Repositories**:
   - Break `backend/repositories/index.js` into distinct repository files matching domains (e.g., `UserRepository.js`, `BookingRepository.js`, `PostRepository.js`).
3. **Structured Central Error Handling**:
   - Implement custom application error classes (e.g., `ValidationError`, `AuthenticationError`, `ResourceNotFoundError`).
   - Throw these exceptions in the service layer, capture them in a global Express error-handling middleware, and map them to their corresponding standard HTTP status codes.

### Phase C: Environment & Security Hardening
1. **JWT Refresh Token Secret**: Re-introduce `JWT_REFRESH_SECRET` into the `.env` configuration as it is used by the authentication `/api/auth/refresh` endpoint.
2. **DB Integrity Checks**: Implement strict schema constraints and foreign key triggers in PostgreSQL script configurations to prevent data isolation issues in production.
3. **Infrastructure Security Controls**: Deploy edge protections (WAF, DDoS mitigation), configure subnet division (Public, Private App, and Isolated DB zones), and establish least-privilege IAM roles and HIDS syslog auditing as specified in [21_INFRASTRUCTURE_SECURITY.md](file:///c:/Users/R%20venkat%20sai/Downloads/dharma-setu/project_docs/21_INFRASTRUCTURE_SECURITY.md).
