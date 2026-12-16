# Phase 1 evidence and design

Scope: foundation for Assessment 03 (reservation database), 09 (Docker), 10 (Git) and 01 (frontend). None are claimed fully complete yet.

## Ownership
Express owns all authoritative business data in PostgreSQL. The Python service will receive validated pricing/ranking inputs in Phase 4; it owns no reservation data. Redis is an optional acceleration/job dependency, not the source of inventory truth. The frontend renders the public catalog using Express.

## Reservation model
A physical room has exactly one InventoryNight row per stay date. The primary key is (roomId, stayDate). Check-out is exclusive; stay dates are property-local calendar dates, while hold expiry is an absolute UTC instant. The migration constrains inventory status and matching room IDs for allocation references, positive capacities, valid amounts and check-out ordering. Later transactions must lock all requested nights in deterministic order, verify ownership and dates, and atomically update inventory and reservation state. The schema alone does not enforce all booking rules or prevent incorrect business-state transitions. Rate plan / property consistency, hold ownership and payment state transitions must be enforced by later services.

## Evidence to capture locally
- `docker compose ps` (healthy dependencies)
- `npm run db:migrate` and `npm run db:seed`
- `scripts/phase1/verify.ps1` (actual tests and build)
- `scripts/phase1/check-live.ps1` (actual live integration)
- Screenshot of catalog and Git commit ID.

The database verification script checks unique room/date and invalid hold-state constraints in rollback-safe transactions. HTTP contract tests use injected repository dependencies; they do not replace future real PostgreSQL concurrency tests. No tests, live deployment, or screenshots are fabricated.
