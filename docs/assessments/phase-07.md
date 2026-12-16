# Phase 7 — engineering quality gates

## Evidence to collect (not claimed yet)

| Assessment | Evidence |
|---|---|
| 09 Docker | Compose ps, successful migration job, proxy and catalog smoke test, restart without data loss |
| 10 Git | Feature branch, reviewed PR, branch protection settings, release tag |
| 11 CI/CD | Successful quality and container-browser jobs, dependency scans, browser report |
| 12 Testing | Phase 3/6 database concurrency and payment integration results, frontend contract tests, browser results |
| 13 API docs | OpenAPI source, imported Postman collection, actual API examples and failure responses |

Run `scripts/phase7/verify.ps1` on the earlier host development stack with FastAPI running, API/web stopped. Run `scripts/phase7/check-live.ps1` and `browser.ps1` against the separate container stack after seeding. Do not weaken assertions or suppress dependency scan failures. Earlier Phase 2 login and Phase 3 concurrency errors must be resolved before declaring completion.

## Architecture and isolation

Loopback Nginx (3216) -> Next.js (3206) -> Express (5206) -> FastAPI (8206), PostgreSQL, Redis. Only Nginx publishes a host port. The container stack is independent of the existing Phase 1 project and uses its own persistent volumes and random secrets. A shared Node image reduces duplication; it includes development tooling (not a minimal hardened production image). Existing worker logic runs inside the Express process. Migration job completes before API launch. No cloud deployment or public HTTPS is claimed.

## Release review

Create a PR, review the changes and CI logs, configure main branch protection with the required checks, require approvals where possible, and tag only a verified merge. This workflow builds images locally in CI; it does not publish them or deploy them. Production release approvals and actual cloud staging/deployment remain Phase 8 tasks. An external payment provider, SMTP and live geocoding still require implementation/approval.
