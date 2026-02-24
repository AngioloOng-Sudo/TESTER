# Business Requirements Document (BRD)

## Project Title
Microgenesis Central Hub

## Document Control
- Version: 1.0
- Status: Draft
- Date: 2026-02-20
- Owner: Product/Engineering Team

## 1. Executive Summary
Microgenesis Central Hub is a centralized internal and client-facing platform that unifies user access, system/module management, notifications, marketplace operations, and AI-assisted workflows. The platform serves three primary user groups: admin, employee, and client.

## 2. Business Problem
Current operations require multiple disconnected tools for user/account administration, internal system access, and client marketplace activity. This creates inefficiency, poor visibility, inconsistent governance, and higher operational risk.

## 3. Business Objectives
- Centralize access to internal systems and client services in one platform.
- Enforce role-based access control and secure authentication across all modules.
- Improve operational efficiency for admin and employee workflows.
- Provide a reliable client commerce experience (product discovery to order tracking).
- Deliver actionable visibility via logs, notifications, and modular controls.

## 4. Scope
### In Scope
- Role-based web application for admin, employee, and client users.
- Authentication flows: login, logout, token refresh, password reset/OTP, Microsoft SSO.
- System and module administration (CRUD/toggle and dependencies).
- Employee and client management features.
- Notifications for employee/client contexts.
- Marketplace flows: products, categories, cart, checkout, orders, saved addresses/payments.
- AI assistant endpoint for employee workflows.

### Out of Scope
- Full platform re-architecture (stack replacement).
- Organization-wide DevOps redesign.
- Unapproved third-party integrations.
- Bulk historical data correction unrelated to approved features.

## 5. Stakeholders
- Business Sponsor: Microgenesis leadership
- Product Owner: Assigned project manager
- Engineering: Frontend + Backend teams
- QA: Quality assurance team
- End Users: Admin, Employee, Client

## 6. User Roles and High-Level Needs
### Admin
- Manage users, roles, departments/job titles, clients, systems/modules.
- View access logs and operational dashboards.
- Maintain product/client management capabilities.

### Employee
- Access authorized systems and modules.
- Receive and manage notifications.
- Maintain profile and preferences.

### Client
- Browse products and categories.
- Manage cart/checkout/orders.
- Manage profile, saved addresses/payments, and notifications.

## 7. Functional Requirements
### FR-01 Authentication and Session Management
- System shall support login/logout with JWT access/refresh tokens.
- System shall support token refresh and forced re-authentication on invalid sessions.
- System shall support password reset with OTP verification.
- System shall support Microsoft SSO callback flow.

### FR-02 Role-Based Access Control
- System shall enforce route-level and API-level authorization for admin, employee, client roles.
- Unauthorized actions shall be denied with clear error feedback.

### FR-03 Admin Operations
- Admin shall manage systems/apps, modules, dependencies, and access policies.
- Admin shall manage employees and clients.
- Admin shall access logs and notifications.

### FR-04 Employee Operations
- Employee shall view and use assigned systems/modules.
- Employee shall receive/manage notifications.

### FR-05 Client Operations
- Client shall complete end-to-end marketplace flow: product browse, cart, checkout, order tracking.
- Client shall manage saved addresses and payment methods.

### FR-06 Notifications
- System shall support listing, reading, mark-all-read, and bulk deletion (where applicable).
- System shall support admin broadcast notifications.

### FR-07 AI Assistant
- System shall expose employee assistant endpoint for scoped AI interactions.

## 8. Non-Functional Requirements
### NFR-01 Security
- Secrets and credentials must come from environment variables.
- JWT handling must prevent unauthorized use and support secure refresh.
- Input validation and sanitization required at API boundaries.

### NFR-02 Reliability
- Critical workflows (auth, system access, checkout) must remain available and error-tolerant.

### NFR-03 Performance
- Core pages and APIs should load/respond within acceptable UX thresholds for normal usage.

### NFR-04 Maintainability
- Type-safe frontend and structured backend modules.
- Clear API contracts and documented endpoints.

### NFR-05 Usability
- Desktop/mobile responsive behavior for key pages.
- Clear loading, empty, success, and error states.

## 9. Major Interfaces and Connections
## Frontend
- Next.js App Router pages for auth, admin, employee, HR/IT employee, client, marketing.
- Internal app API route: `/api/chat`.

## Backend API Domains
- `/api/auth/` (accounts)
- `/api/inventory/` (apps, modules, dependencies, upload icon)
- `/api/notifications/` (employee/client notifications + broadcast)
- `/api/marketplace/` (products, categories, cart, checkout, orders, saved data)
- `/api/ai/` (employee assistant)

## Data and External Services
- Supabase PostgreSQL as primary data store.
- Microsoft SSO provider.
- Gemini API integration for AI assistant.
- Email service for account/password flows.

## 10. Business Rules
- Admin-only actions must not be executable by non-admin roles.
- Users can access only role-allowed pages/endpoints.
- Session expiration requires controlled token refresh or login redirect.
- Marketplace actions requiring identity must require valid authenticated session.

## 11. Assumptions
- Users have stable internet connectivity for API/database interactions.
- Required environment variables are configured per environment.
- Roles are correctly provisioned in backend data.

## 12. Constraints
- Existing stack: Next.js + Django REST + Supabase PostgreSQL.
- Legacy compatibility requirements for existing API consumers.
- Shared database discipline needed during active development.

## 13. Risks and Mitigation
- Security risk (authz/session misuse): enforce RBAC checks + token handling standards.
- Data integrity risk (schema mismatches): migration discipline + staging verification.
- Regression risk (shared components/APIs): type/build/test gates + role-flow validation.
- Delivery risk (scope creep): strict in-scope/out-of-scope control.

## 14. Success Metrics (KPIs)
- Reduction in multi-tool process dependencies for target workflows.
- Successful completion rate for auth and marketplace flows.
- Decrease in access-related incidents and permission defects.
- Build/typecheck/backend check pass rate for release candidates.

## 15. Acceptance Criteria (Business Level)
- All defined role-based journeys are executable end-to-end.
- API and UI behavior conform to approved requirements.
- Security baseline is validated (authn/authz/input/session/secrets).
- Key operational dashboards and management modules are usable.
- Marketplace and notification workflows function without critical defects.

## 16. Traceability (High-Level)
- Frontend pages/routes: `src/app/**/page.tsx`, `src/app/**/layout.tsx`, `src/app/**/route.ts`
- Backend URL maps: `mgencentralhub_backend/mgencentralhub_backend/urls.py`, `mgencentralhub_backend/*/urls.py`
- Shared frontend API client: `src/lib/api.ts`
- Domain API wrappers: `src/lib/api/modules.ts`, `src/lib/api/marketplace.ts`

## 17. Sign-Off
- Business Owner: Pending
- Product Owner: Pending
- Engineering Lead: Pending
- QA Lead: Pending
