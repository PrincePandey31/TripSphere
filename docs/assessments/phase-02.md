# Phase 2 — Authentication and booking API foundation

Scope: assessment 04 (partial) and assessment 02 (partial). Phase 1 catalog remains unchanged. New tables AuthSession and AuditEvent are additive. Passwords use asynchronous salted scrypt (N=32768,r=8,p=3); access tokens use strict HS256 JWTs with 15-minute expiry; refresh tokens are random opaque values, stored only as SHA-256 digests. Sessions expire after seven days and refresh uses a conditional update to prevent token reuse. Old access tokens remain valid until their expiry or logout. Replaying an old refresh token is rejected; automatic session-family compromise revocation is not implemented. Roles come from the database on every protected request. Public registration only creates travelers; reserved demo addresses cannot be registered. Property managers are restricted to assigned properties; support and admin can read booking summaries across properties. No guest names or payment references are exposed by booking reads. Audit events cover successful registration, login, refresh, logout and management edits, not all rejected requests. Redis rate-limits authentication by peer IP (15 requests/minute, fixed window). Reverse proxy trust configuration and distributed abuse protection must be reviewed before deployment. JWT implementation is intentionally dependency-free for this local upgrade and requires security review before production use. Use HTTPS outside loopback. Demo credentials must never be deployed to production.

## Endpoints (prefix /api/v1)

- POST /auth/register, /auth/login (email/password), /auth/refresh (refreshToken)
- GET /auth/me; POST /auth/logout (Bearer access token)
- GET /properties; GET /properties/:id; GET /properties/:id/availability?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=2
- GET /management/properties; PATCH /management/properties/:id (name/description); PATCH /management/room-types/:id (name/baseRate decimal string)
- GET /reservations; GET /reservations/:reference; GET /admin/audit

Availability counts active rooms that have AVAILABLE rows for every requested night; dates are property calendar dates, checkout exclusive, 1–30 nights. It is indicative, not a booking guarantee. Missing and held nights are unavailable. Historical dates can be queried. Actual holds, expiry, reservations, payment verification, cancellation, refunds, pricing and frontend login are not yet implemented. No booking writes are exposed before the consistency engine. Property and room creation/inventory administration are deferred. Phase 2 does not finish assessments 02 or 04.

## Evidence

Run scripts/phase2/setup.ps1, seed-demo.ps1, verify.ps1, and check-live.ps1 after starting API. Unit and mocked API contracts are distinct from live checks. Capture actual console results; no test pass is claimed without execution. Live check creates and revokes demo sessions and adds audit events; it does not create or mutate reservations. Existing demo users retain their passwords on reseed. Use only synthetic accounts.
