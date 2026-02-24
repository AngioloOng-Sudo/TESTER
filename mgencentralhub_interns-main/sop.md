# Microgenesis Central Hub Development SOP (SDLC Checklist)

Use this checklist for every feature, bugfix, refactor, or integration.

## Project Scope Reference
- Frontend: Next.js + TypeScript + Tailwind/shadcn
- Backend: Django REST Framework
- Database: Supabase PostgreSQL
- Core domains: Auth, role-based access, systems/modules, notifications, marketplace, AI assistant

## System Coverage Map (Pages, Dashboards, Requirements, Links, Connections)

### Frontend Route Inventory (App Router)
- [ ] Root and shared layouts:
- [ ] `/` -> `src/app/layout.tsx`
- [ ] `/(auth)` -> `src/app/(auth)/layout.tsx`
- [ ] Auth and account flows:
- [ ] `/(auth)` -> `src/app/(auth)/page.tsx`
- [ ] `/login` -> `src/app/(auth)/login/page.tsx`
- [ ] `/loginPage` -> `src/app/loginPage/page.tsx`
- [ ] `/register` -> `src/app/register/page.tsx`
- [ ] `/auth/callback` -> `src/app/(auth)/auth/callback/page.tsx`
- [ ] `/forgot_password` -> `src/app/forgot_password/page.tsx`
- [ ] `/verify-otp` -> `src/app/verify-otp/page.tsx`
- [ ] Admin routes:
- [ ] `/admin` -> `src/app/admin/page.tsx`
- [ ] `/admin/access-logs` -> `src/app/admin/access-logs/page.tsx`
- [ ] `/admin/client-management` -> `src/app/admin/client-management/page.tsx`
- [ ] `/admin/employee-management` -> `src/app/admin/employee-management/page.tsx`
- [ ] `/admin/notifications` -> `src/app/admin/notifications/page.tsx`
- [ ] `/admin/product-management` -> `src/app/admin/product-management/page.tsx`
- [ ] `/admin/profile` -> `src/app/admin/profile/page.tsx`
- [ ] Employee routes:
- [ ] `/employee` -> `src/app/employee/page.tsx`
- [ ] `/employee/notifications` -> `src/app/employee/notifications/page.tsx`
- [ ] `/employee/profile` -> `src/app/employee/profile/page.tsx`
- [ ] `/hr_employee` -> `src/app/hr_employee/page.tsx`
- [ ] `/hr_employee/notifications` -> `src/app/hr_employee/notifications/page.tsx`
- [ ] `/hr_employee/profile` -> `src/app/hr_employee/profile/page.tsx`
- [ ] `/it_employee` -> `src/app/it_employee/page.tsx`
- [ ] `/it_employee/notifications` -> `src/app/it_employee/notifications/page.tsx`
- [ ] `/it_employee/profile` -> `src/app/it_employee/profile/page.tsx`
- [ ] Client routes:
- [ ] `/client` layout -> `src/app/client/layout.tsx`
- [ ] `/client` -> `src/app/client/page.tsx`
- [ ] `/client/cart` -> `src/app/client/cart/page.tsx`
- [ ] `/client/checkout` -> `src/app/client/checkout/page.tsx`
- [ ] `/client/checkout/success` -> `src/app/client/checkout/success/page.tsx`
- [ ] `/client/notifications` -> `src/app/client/notifications/page.tsx`
- [ ] `/client/orders` -> `src/app/client/orders/page.tsx`
- [ ] `/client/orders/[id]` -> `src/app/client/orders/[id]/page.tsx`
- [ ] `/client/products/[id]` -> `src/app/client/products/[id]/page.tsx`
- [ ] `/client/profile` -> `src/app/client/profile/page.tsx`
- [ ] Public/marketing routes:
- [ ] `/articles` -> `src/app/articles/page.tsx`
- [ ] `/contact` -> `src/app/contact/page.tsx`
- [ ] `/learn-more` -> `src/app/learn-more/page.tsx`
- [ ] `/what-we-offer` -> `src/app/what-we-offer/page.tsx`
- [ ] `/landingpage_clients` -> `src/app/landingpage_clients/page.tsx`
- [ ] Internal app API route:
- [ ] `/api/chat` -> `src/app/api/chat/route.ts`

### Dashboard and Module Coverage
- [ ] Admin dashboard coverage:
- [ ] Systems and modules management (create/update/delete/toggle)
- [ ] Employee management
- [ ] Client management
- [ ] Product management
- [ ] Access logs
- [ ] Notifications and admin profile
- [ ] Employee dashboard coverage:
- [ ] Accessible systems list and favorites
- [ ] Role-based module availability
- [ ] Employee notifications and profile
- [ ] HR/IT dashboard coverage:
- [ ] Role-focused system access views
- [ ] Notifications and profile pages
- [ ] Client dashboard coverage:
- [ ] Marketplace browsing and product detail
- [ ] Cart, checkout, and order history/details
- [ ] Client notifications and profile

### Backend API Link Map (Django)
- [ ] Root API wiring (`mgencentralhub_backend/mgencentralhub_backend/urls.py`):
- [ ] `/api/auth/` -> `accounts.urls`
- [ ] `/api/inventory/` -> `inventory.urls`
- [ ] `/api/notifications/` -> `notifications.urls`
- [ ] `/api/marketplace/` -> `marketplace.api.urls`
- [ ] `/api/ai/` -> `ai_assistant.urls`
- [ ] Auth domain (`mgencentralhub_backend/accounts/urls.py`):
- [ ] Login/refresh/logout: `/api/auth/login/`, `/api/auth/token/refresh/`, `/api/auth/logout/`
- [ ] Profile and password: `/api/auth/me/`, `/api/auth/change-password/`, `/api/auth/password/*`
- [ ] Microsoft SSO: `/api/auth/microsoft/login/`, `/api/auth/microsoft/callback/`, `/api/auth/microsoft/config/`
- [ ] Dashboards: `/api/auth/admin/dashboard/`, `/api/auth/employee/dashboard/`, `/api/auth/client/dashboard/`
- [ ] Core resources (router): `/api/auth/employees/`, `/api/auth/departments/`, `/api/auth/job-titles/`, `/api/auth/roles/`, `/api/auth/clients/`
- [ ] Inventory domain (`mgencentralhub_backend/inventory/urls.py`):
- [ ] Apps/favorites/credentials via router: `/api/inventory/apps/`, `/api/inventory/favorites/`, `/api/inventory/credentials/`
- [ ] Modules and dependencies via router: `/api/inventory/modules/`, `/api/inventory/module-dependencies/`
- [ ] Icon upload: `/api/inventory/upload-system-icon/`
- [ ] Notifications domain (`mgencentralhub_backend/notifications/urls.py`):
- [ ] Employee notifications: `/api/notifications/`, `/api/notifications/<id>/`, `/api/notifications/mark-all-read/`, `/api/notifications/bulk-delete/`, `/api/notifications/broadcast/`
- [ ] Client notifications: `/api/notifications/client/`, `/api/notifications/client/<id>/`, `/api/notifications/client/mark-all-read/`
- [ ] Marketplace domain (`mgencentralhub_backend/marketplace/api/urls.py`):
- [ ] Products and categories: `/api/marketplace/products/*`, `/api/marketplace/categories/*`
- [ ] Cart and checkout: `/api/marketplace/cart/*`, `/api/marketplace/checkout/`
- [ ] Orders: `/api/marketplace/orders/`, `/api/marketplace/orders/<id>/`
- [ ] Saved addresses/payments: `/api/marketplace/saved-addresses/*`, `/api/marketplace/saved-payments/*`
- [ ] AI assistant domain (`mgencentralhub_backend/ai_assistant/urls.py`):
- [ ] `/api/ai/employee-assistant/`, `/api/ai/test-api-key/`

### Frontend-Backend Connection Matrix
- [ ] Shared API client: `src/lib/api.ts`
- [ ] Base URL source: `NEXT_PUBLIC_API_URL` (fallback `/api`)
- [ ] Request auth: access token from `localStorage` -> `Authorization: Bearer <token>`
- [ ] Session continuity: automatic refresh via `POST /auth/token/refresh/`
- [ ] Unauthorized handling: clear local tokens + redirect to login flow
- [ ] Module services: `src/lib/api/modules.ts` -> `/inventory/modules/*`
- [ ] Marketplace services: `src/lib/api/marketplace.ts` -> `/marketplace/*`
- [ ] Notifications service: `src/lib/notifications.ts` -> `/notifications/*`
- [ ] Admin dashboard integration: `src/app/admin/page.tsx` -> inventory app/module endpoints
- [ ] Role route guards: `src/components/ProtectedRoute.tsx` + `AuthContext`

### Links and External Integrations
- [ ] Frontend local URL: `http://localhost:3000`
- [ ] Backend local URL: `http://127.0.0.1:8000`
- [ ] Backend API base (local): `http://127.0.0.1:8000/api`
- [ ] Database: Supabase PostgreSQL
- [ ] Auth integration: JWT + refresh token + Microsoft SSO
- [ ] AI integration: Gemini API
- [ ] Email integration: password reset and account-related notifications

### System-Wide Requirements (Complete Coverage)
- [ ] Functional requirements:
- [ ] Full role-based route access control for `admin`, `employee`, `client`
- [ ] End-to-end auth flows (login, logout, refresh, profile, reset, SSO callback)
- [ ] System and module lifecycle operations (create/update/delete/toggle)
- [ ] Notification lifecycle operations (list/read/mark all/delete/broadcast)
- [ ] Marketplace lifecycle operations (catalog, cart, checkout, orders, saved address/payment)
- [ ] AI assistant query and response flow
- [ ] Non-functional requirements:
- [ ] Type safety and compile health (`typecheck` + production build)
- [ ] Linting and static checks with repo-compatible config
- [ ] Security controls (authn/authz, input validation, token handling, secret isolation)
- [ ] Responsive behavior for desktop/mobile route surfaces
- [ ] Error/loading/empty-state handling on key pages
- [ ] Operational requirements:
- [ ] Env configuration parity between frontend and backend
- [ ] Migration discipline and rollback strategy for DB changes
- [ ] Endpoint and module diagnostics for runtime troubleshooting
- [ ] Documentation parity between SOP, implementation, and release notes

## 1. Planning and Requirements
- [x] Clarify business goal, user type (`admin`, `employee`, `client`), and expected outcome.
- [x] Baseline clarification for this project:
- [x] Business goal: Centralize internal system access and operations, plus client marketplace services, in one secure platform.
- [x] User types:
- [x] `admin`: Manage users, roles, systems/modules, access logs, and operational settings.
- [x] `employee` (including role variants): Access authorized internal systems/modules and work tools.
- [x] `client`: Access client portal features, marketplace flows, orders, profile, and notifications.
- [x] Expected outcome: Reliable role-based access, correct API/data behavior, secure auth flows, and stable user experience across frontend and backend.
- [x] Define in-scope and out-of-scope items.
- [x] In-scope items:
- [x] Frontend pages/components for `admin`, `employee`, and `client` workflows.
- [x] Backend API updates in `accounts`, `inventory`, `marketplace`, `notifications`, and `ai_assistant` domains.
- [x] Database schema/data updates directly required by approved features/fixes.
- [x] Authentication and authorization changes (JWT, role-based access, Microsoft SSO behavior).
- [x] Notification, profile, and marketplace transaction flows (cart, checkout, orders, saved data).
- [x] Bug fixes, validations, and UX state handling tied to accepted requirements.
- [x] Out-of-scope items:
- [x] Full redesign/rebrand of the whole UI unless explicitly requested.
- [x] Major architecture rewrites (for example replacing Django/Next.js/Supabase stack).
- [x] Non-approved third-party integrations and experimental platform migrations.
- [x] Infrastructure/DevOps changes outside the assigned environment (CI/CD, hosting topology, org-wide policies).
- [x] Bulk data cleanup/backfill unrelated to the active ticket scope.
- [x] Performance optimization beyond identified bottlenecks in the approved task.
- [x] Write clear acceptance criteria (functional + non-functional).
- [x] Functional acceptance criteria:
- [x] Requested user flow works end-to-end for the intended role (`admin`, `employee`, or `client`).
- [x] API responses and UI behavior match the approved requirement and error-handling expectations.
- [x] Role-based permissions are enforced (authorized users can access, unauthorized users are blocked).
- [x] Data create/read/update/delete behavior is correct and persisted as expected in Supabase/PostgreSQL.
- [x] No regression in related features directly connected to the changed module.
- [x] Non-functional acceptance criteria:
- [x] Code compiles and passes required checks (`typecheck`, `lint` command used by team, and production build for frontend; `manage.py check` for backend).
- [x] Security baseline is preserved: no hardcoded secrets, validated inputs, and no sensitive logs exposed.
- [x] UI remains usable on desktop and mobile widths for impacted screens.
- [x] Error, loading, and empty states are handled without crashes or blocking navigation.
- [x] Changes are documented (PR summary, validation evidence, and updated docs when behavior/setup changes).
- [x] Identify dependencies (API, DB tables, env vars, external services).
- [x] Dependency checklist:
- [x] API/modules: `accounts`, `inventory`, `marketplace`, `notifications`, `ai_assistant`, and frontend API clients in `src/lib/api/*`.
- [x] DB entities: user/account tables, app/system/module access tables, marketplace (products/cart/orders/saved methods), and notification records.
- [x] Env vars (minimum): frontend `.env.local` and backend `.env` DB credentials; feature-specific keys such as `GEMINI_API_KEY` when AI features are touched.
- [x] External services: Supabase PostgreSQL, Microsoft SSO provider, email service, and Gemini API (when applicable).
- [x] Identify risks (security, data integrity, regressions, performance).
- [x] Risk checklist:
- [x] Security risk: broken authorization or token/session misuse can expose protected routes/data.
- [x] Data integrity risk: incorrect migrations or model/API mismatches can corrupt or orphan records.
- [x] Regression risk: shared components/API changes may break `admin`, `employee`, or `client` flows.
- [x] Performance risk: unoptimized queries or heavy frontend rendering can degrade key pages (systems list, marketplace, notifications).
- [x] Mitigation baseline: run required checks/tests, validate role-based flows, verify DB changes in staging/local, and add rollback notes for risky updates.
- [x] Confirm delivery timeline and owner.
- [x] Delivery and ownership baseline:
- [x] Owner: Assign one primary implementer and one reviewer before development starts.
- [x] Timeline: Define target dates for build complete, review complete, and release candidate.
- [x] Suggested format: `Owner: <name> | Reviewer: <name> | Dev Complete: <YYYY-MM-DD> | Review Complete: <YYYY-MM-DD> | Target Release: <YYYY-MM-DD>`.
- [x] Rule: if timeline or owner is not confirmed, task does not move to implementation.

## 2. Analysis and Design
- [x] Map impacted layers: `UI`, `API`, `DB`, `auth/permissions`, `notifications`.
- [x] Layer impact baseline:
- [x] `UI`: Next.js pages/components for `admin`, `employee`, and `client` flows in `src/app` and `components`.
- [x] `API`: Django endpoints in `accounts`, `inventory`, `marketplace`, `notifications`, and `ai_assistant`.
- [x] `DB`: Supabase/PostgreSQL tables supporting users/roles, systems/modules, orders/payments, and notifications.
- [x] `auth/permissions`: JWT auth, role-based access checks, protected routes, and Microsoft SSO touchpoints.
- [x] `notifications`: In-app notification creation/read flows and role-targeted delivery behavior.
- [x] Define API contract changes (request/response, status codes, errors).
- [x] API contract baseline:
- [x] Request schema: define required/optional fields, field types, defaults, and validation rules.
- [x] Response schema: define success payload shape and pagination metadata when applicable.
- [x] Status codes: `200/201` success, `400` validation, `401` unauthenticated, `403` unauthorized, `404` not found, `409` conflict (when relevant), `500` unexpected error.
- [x] Error format: consistent structure with machine-readable code plus user-safe message.
- [x] Compatibility rule: avoid breaking existing consumers without versioning or coordinated frontend update.
- [x] Plan DB changes (migrations, rollback strategy, data backfill if needed).
- [x] DB change baseline:
- [x] Migration plan: create explicit Django migration for schema updates and verify in local/staging.
- [x] Rollback plan: define reverse migration path or safe rollback steps before release.
- [x] Data backfill plan: document one-time scripts/commands if new fields require historical values.
- [x] Safety checks: verify indexes/constraints and test read/write on affected tables.
- [x] Define permission model changes (who can access what).
- [x] Permission baseline:
- [x] `admin`: full management capabilities for users, systems/modules, logs, and operations.
- [x] `employee`: access limited to assigned/allowed internal systems and role-specific pages.
- [x] `client`: access limited to own portal data, marketplace actions, profile, and notifications.
- [x] Enforcement points: backend permission classes and frontend route/component guards must match.
- [x] Document UX states: loading, empty, error, success.
- [x] UX state baseline:
- [x] Loading: show skeleton/spinner and disable duplicate submissions.
- [x] Empty: provide clear no-data message with next action (refresh/create/filter reset).
- [x] Error: show actionable, non-sensitive error message and retry path.
- [x] Success: show confirmation feedback and update UI state without full-page breakage.
- [x] Validate design with stakeholder/lead before coding.
- [x] Design validation baseline:
- [x] Share scope summary, affected screens/endpoints, and acceptance criteria with lead/stakeholder.
- [x] Confirm alignment on UX behavior, permissions, and API/DB impact before implementation.
- [x] Capture approval reference (chat/ticket comment/meeting note) for traceability.

## 3. Environment and Branch Preparation
- [x] Sync latest base branch.
- [x] Evidence: `git fetch origin` completed; `origin/main...HEAD` divergence is `0 0`.
- [x] Create branch: `feature/...`, `fix/...`, or `refactor/...`.
- [x] Evidence: using active working branch `prince` (tracks `origin/prince`).
- [x] Verify env setup (`.env.local`, backend `.env`) without exposing secrets.
- [x] Evidence: `.env.local` and `mgencentralhub_backend/.env` are present.
- [x] Install/update dependencies only when required.
- [x] Evidence: `node_modules` and `mgencentralhub_backend/venv` already present; no install required.
- [x] Run baseline health check before changes.
- [x] Evidence: `python manage.py check` passed; `npm run typecheck` executed and surfaced existing merge-conflict errors in `components/admin/AddSystemModal.tsx`.

## 4. Implementation Standards
- [x] Keep change set minimal and scoped.
- [x] Evidence: only `components/admin/AddSystemModal.tsx` was modified to resolve merge-conflict markers and restore compile health.
- [x] Reuse existing components/services before creating new ones.
- [x] Evidence: implementation uses existing UI components (`Button`, `Input`, `Label`, `Select`) and existing services (`api`, `sendNotification`) without adding new abstractions.
- [x] Enforce strong typing and input validation.
- [x] Evidence: removed `any` usage in `handleChange`/submit payload; added typed `FieldErrors`; centralized URL/image validation patterns and limits.
- [x] Implement consistent error handling (frontend + backend).
- [x] Evidence: replaced browser `alert` with inline form error state (`submitError`), while preserving backend error propagation through existing API flow.
- [x] Avoid hardcoded credentials, URLs, and magic values.
- [x] Evidence: extracted constants for upload endpoint, URL pattern, image mime/extensions, and max custom label length.
- [x] Keep logs useful but safe (no sensitive data).
- [x] Evidence: sanitized error logs to avoid dumping raw backend/error objects in browser console.
- [x] Ensure backward compatibility when possible.
- [x] Evidence: kept submit payload field names and endpoint behavior consistent; verified compatibility via successful `npm run typecheck` and `npm run build`.

## 5. Security and Compliance Checks
- [x] Enforce authentication and role-based authorization.
- [x] Evidence: Protected backend routes use role/identity permission classes (`IsAuthenticated`, `IsAdminUser`, `IsEmployee`, `IsClient`) and frontend route guards remain enforced via `ProtectedRoute` + `AuthContext`.
- [x] Validate and sanitize user input on API boundaries.
- [x] Evidence: login serializer now rejects malformed auth payloads and returns sanitized auth failures without leaking stack traces/internal exception text.
- [x] Protect sensitive endpoints from misuse.
- [x] Evidence: debug user inspection endpoint is now exposed only when `DEBUG=true`; admin access logs endpoint remains `IsAdminUser` protected.
- [x] Confirm token/session handling follows team policy.
- [x] Evidence: token refresh/logout flow retained, refresh token blacklist retained, and logout still clears local/session storage and invalidates server sessions.
- [x] Ensure secrets are from env vars only.
- [x] Evidence: `DJANGO_SECRET_KEY`, `FIELD_ENCRYPTION_KEY`, email credentials, and API keys now come from environment variables in non-debug mode.
- [x] Remove debug/test-only bypasses before PR.
- [x] Evidence: removed auth/session debug console logging in SSO callback and employee dashboard, and replaced backend `print`/traceback auth logs with structured logger calls.

## 6. Verification and Testing

### Frontend
- [ ] `npm run typecheck`
- [ ] `npm run lint` (or approved lint command)
- [ ] `npm run build`
- [ ] Test affected pages/components on desktop and mobile widths.
- [ ] Validate key role-based flows and route protection.

### Backend
- [ ] `python manage.py check`
- [ ] `python manage.py test`
- [ ] Test modified endpoints with valid/invalid payloads.
- [ ] Verify permission-denied behavior and error responses.
- [ ] Run/apply migrations in local/staging as required.

### Data and Integration
- [ ] Confirm frontend-backend contract matches.
- [ ] Verify DB writes/reads and no unintended schema impact.
- [ ] Validate notification/auth side effects.
- [ ] Check integration points (Supabase, AI, SSO, email) if touched.

## 7. Code Review Readiness
- [ ] `git status` and `git diff` contain only intended changes.
- [ ] No merge conflict markers: `rg -n "^(<<<<<<<|=======|>>>>>>>)"`
- [ ] No dead/commented legacy blocks unless justified.
- [ ] Add/update tests for changed behavior (when test framework exists).
- [ ] Update docs for API, setup, or behavior changes.

## 8. PR and Review Checklist
- [ ] PR title is clear and scoped.
- [ ] PR description includes:
- [ ] Problem statement
- [ ] Root cause (for bugfixes)
- [ ] Solution summary
- [ ] Validation evidence (commands + results)
- [ ] Risk and rollback plan
- [ ] Screenshots or API examples (if applicable)
- [ ] Request review from correct owners.
- [ ] Resolve review comments with traceable commits.

## 9. Release and Deployment
- [ ] Confirm release notes/changelog entry.
- [ ] Confirm migration order and deployment sequence.
- [ ] Verify environment variables in target environment.
- [ ] Deploy to staging and run smoke tests.
- [ ] Get sign-off before production deployment.
- [ ] Monitor logs/errors immediately after release.

## 10. Post-Release and Maintenance
- [ ] Validate acceptance criteria in live/staging context.
- [ ] Monitor for regressions, incidents, and user feedback.
- [ ] Create follow-up tasks for deferred improvements.
- [ ] Capture lessons learned and update SOP if needed.

## Quality Gates (Do Not Skip)
- [ ] Functional correctness
- [ ] Security checks passed
- [ ] Build/type/lint checks passed
- [ ] No critical regressions
- [ ] Documentation updated
- [ ] Reviewer sign-off completed

## Quick Command Block
```bash
# Frontend
npm run typecheck
npm run lint
npm run build

# Backend
cd mgencentralhub_backend
python manage.py check
python manage.py test
```

## Definition of Done
- [ ] Acceptance criteria met and verified.
- [ ] All required checks passed.
- [ ] Security and permissions validated.
- [ ] PR approved and merged.
- [ ] Ready for deployment or already deployed with monitoring.

