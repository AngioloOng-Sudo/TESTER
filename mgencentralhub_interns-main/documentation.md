# SDLC Documentation Inventory

This document lists the standard documentation needed across the Software Development Life Cycle (SDLC), plus a project-specific status for Microgenesis Central Hub.

## 1. Planning and Initiation
### Required
- [ ] Project Charter
- [x] Business Requirements Document (BRD)
- [ ] Product Requirements Document (PRD)
- [ ] Scope Statement (in-scope / out-of-scope)
- [ ] Stakeholder Register
- [ ] Milestone Plan / Roadmap
- [ ] Risk Register (initial)
- [ ] Budget/Resource Plan (if applicable)

### Existing in Repository
- [x] `BRD.md`
- [x] `sop.md` (contains scope and planning checkpoints)

## 2. Analysis and Design
### Required
- [ ] Functional Requirements Specification (FRS)
- [ ] Non-Functional Requirements Specification (NFR)
- [ ] Use Cases / User Stories with Acceptance Criteria
- [ ] System Architecture Document (HLD)
- [ ] Detailed Design Document (LLD)
- [ ] API Contract Specification
- [ ] Data Model / ERD
- [ ] Security Design / Threat Model
- [ ] UX Flows / Wireframes

### Existing in Repository
- [x] `sop.md` (contains route map, API links, and requirement checklists)
- [x] `project_structure.md` (implementation structure reference)
- [x] `ROLE_BASED_ACCESS_CONTROL_DOCUMENTATION.md`

## 3. Development
### Required
- [ ] Development Plan (branching, code standards, CI expectations)
- [ ] Coding Standards / Conventions
- [ ] Module-Level Technical Specs
- [ ] Environment Setup Guide
- [ ] Change Log / Implementation Notes
- [ ] Migration Plan (for DB/schema changes)

### Existing in Repository
- [x] `README.md` (setup and run instructions)
- [x] `SUPABASE_MIGRATION_GUIDE.md`
- [x] `DJANGO_TO_SUPABASE_MIGRATION_COMPLETE.md`
- [x] `JERWIN_CODE_CHANGES_SUMMARY.md`
- [x] `MICROSOFT_SSO_CODE_CHANGES.md`
- [x] `MICROSOFT_SSO_IMPLEMENTATION.md`

## 4. Testing and Quality Assurance
### Required
- [ ] Test Strategy / Test Plan
- [ ] Test Cases (functional, integration, regression)
- [ ] Test Data Plan
- [ ] Traceability Matrix (requirements to test cases)
- [ ] Defect Log / Bug Tracker Export
- [ ] UAT Plan and UAT Sign-off

### Existing in Repository
- [x] `MICROSOFT_SSO_TESTING_GUIDE.md`
- [x] `TESTING_GUIDE_PROFILE_PICTURE.md`
- [x] `JERWIN_CODE_VERIFICATION.md`
- [x] `BACKEND_NETWORK_ERRORS_FIX.md`
- [x] `BACKEND_NETWORK_ERRORS_RESOLUTION.md`
- [x] `DEBUG_UPLOAD_ISSUE.md`
- [x] `NOTIFICATIONS_404_FIX.md`
- [x] `PROFILE_VALIDATION_FIX.md`

## 5. Security and Compliance
### Required
- [ ] Security Test Report (auth, authz, session, input validation)
- [ ] Compliance Checklist (org/regulatory, if applicable)
- [ ] Secrets and Key Management Policy
- [ ] Access Control Matrix
- [ ] Vulnerability Assessment Report

### Existing in Repository
- [x] `ROLE_BASED_ACCESS_CONTROL_DOCUMENTATION.md`
- [x] `MICROSOFT_SSO_CHECKLIST.md`
- [x] `MICROSOFT_SSO_QUICK_REFERENCE.md`

## 6. Deployment and Release
### Required
- [ ] Release Plan / Deployment Runbook
- [ ] Rollback Plan
- [ ] Production Readiness Checklist
- [ ] Environment Configuration Matrix (dev/staging/prod)
- [ ] Release Notes

### Existing in Repository
- [x] `RESTART_BACKEND_GUIDE.md`
- [x] `README.md` (runtime and setup guidance)

## 7. Operations and Maintenance
### Required
- [ ] Operations Manual
- [ ] Incident Response Runbook
- [ ] Monitoring and Alerting Guide
- [ ] SLA/SLO Definitions (if applicable)
- [ ] Post-Implementation Review / Retrospective

### Existing in Repository
- [ ] (No dedicated operations manual identified)

## 8. Feature/Module-Specific Docs (Project-Specific)
### Existing in Repository
- [x] `ADMIN_PANEL_PROFILE_PICTURE.md`
- [x] `PROFILE_PICTURE_IMPLEMENTATION.md`
- [x] `PROFILE_PICTURE_CROP_FEATURE.md`
- [x] `FINAL_FIX_PROFILE_PICTURE.md`
- [x] `CLIENT_BILLING_DOCUMENTATION.md`
- [x] `SAVED_PAYMENT_FEATURE.md`
- [x] `DATABASE_COLUMN_CONFIRMATION.md`
- [x] `REDIRECT_URI_UPDATE_REQUEST.md`

## 9. Recommended Missing Documents to Add Next
Priority order:
1. `PRD.md` (product-level functional scope and release goals)
2. `SAD.md` (System Architecture Document: HLD/LLD, integrations, trust boundaries)
3. `API_SPEC.md` (canonical endpoint contracts)
4. `TEST_PLAN.md` and `TEST_CASES.md` (formal QA coverage)
5. `RELEASE_RUNBOOK.md` + `ROLLBACK_PLAN.md`
6. `OPERATIONS_RUNBOOK.md` (monitoring, incidents, escalation)
7. `RISK_REGISTER.md`
8. `RTM.md` (Requirements Traceability Matrix)

## 10. Notes
- This inventory is a governance checklist; not all items are mandatory for every minor change.
- For major releases, all required sections should be completed or explicitly waived with approval.
