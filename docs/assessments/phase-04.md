# Phase 4 — Pricing, recommendations and destination analytics

## Setup and evidence

1. Complete Phase 2 authentication and Phase 3 setup and concurrency checks first. Stop only TripSphere API and Python processes before installing.
2. Run `install-phase4.ps1 -Destination P:\TripSphere` from the extracted package. Run `scripts/phase4/setup.ps1` in the project. There is no new migration or npm dependency.
3. Start `scripts/phase4/start-engine.ps1` in one terminal. Run `scripts/phase4/verify.ps1` in another, with API stopped. It runs Python tests and the Phase 3 real database fixture twice (legacy and priced booking). Start `scripts/phase4/start-api.ps1` and run `scripts/phase4/check-live.ps1` from a separate terminal.
4. Save real test output, API response examples and benchmark output. Never include secrets or tokens. Do not mark assessments complete until local tests pass.

## Pricing policy

Amounts use Decimal and two-decimal INR precision, rounding half up at each charge. The checked-in `services/travel-engine/app/pricing-rules.json` controls the policy. Restart the engine after changing it; review changes and change the policy version when rules change. Rules are synthetic, not actual tax or hotel policy.

- Base = nightly rate × number of nights, excluding checkout date.
- Peak months December and January: add 15% of base for each peak night.
- Demand surcharge: if at least 75% of recorded sellable room-nights are held/booked, add 10% of base plus seasonal surcharge. Blocked/missing records do not count; this is inventory utilization, not actual guest occupancy.
- Five nights or more: discount 5% of base plus surcharges.
- Tax: 12% of the discounted subtotal.
- Cancellation preview: full refund at least 24 hours before check-in, otherwise 50% fee; optional explicit policy parameters support alternate calculations. Preview is not yet enforced in Phase 3 cancellation (existing pending full-refund behavior remains). Phase 6 must snapshot booking terms and reconcile actual payments/refunds.

Example: INR 2400 for two January nights at low demand gives base 4800, seasonal 720, tax 662.40, total 6182.40.

## Service boundaries

Express reads PostgreSQL, validates room type and dates, then passes only catalog and inventory aggregates (no guest credentials or personal data) to FastAPI. Python does not own business records. The API has a 2.5-second timeout; no automatic retries. A bad or unavailable engine fails the priced hold before mutation. `PHASE4_PRICING=true` enables the integration; the Phase 4 start script sets it explicitly. Existing legacy startup does not enable dynamic pricing. With priced mode, totals are stored in the existing hold quote fields and copied on checkout. Quotes are indicative until a hold is created. Existing holds are not repriced. The external call takes place within the existing global booking lock: acceptable for local assessment, but reduces throughput. No new data schema or generated client required. INR only; no FX or real tax compliance. No actual payment or AI model.

## Interfaces

Private FastAPI: `POST /v1/pricing/quote`, `POST /v1/pricing/cancellation`, `POST /v1/search/rank`; Swagger `/docs`. Bind to loopback; do not expose these endpoints publicly (they accept pricing inputs). Express public read-only routes: `GET /api/v1/travel/quote?roomTypeId=...&checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=2` and `GET /api/v1/travel/recommendations?checkIn=...&checkOut=...&guests=2&destination=Bhopal&budget=10000&limit=20`. Budget applies to full-stay price. Recommendation candidates must have capacity and at least one physical room available for every requested night. Ranking weights: relative price 60%, capacity fit 25%, availability 15% (five-room cap), deterministic ties by price then room-type ID. Results are room-type options, not one row per hotel. Destination analytics describe eligible candidates after budget filtering, before result limit; average is an unweighted mean of room-type stay totals. Candidate scan capped at 100 room types, with a truncation flag; not a complete market ranking. Inventory changes can invalidate indicative quotes. Public quote does not guarantee availability. Production should add rate limiting, indexed aggregate queries and internal service auth/network isolation.

## Tests and limits

Python: health regressions, season boundaries, decimal rounding, demand/discount/tax, invalid data, configurable rules, cancellation boundary, budget, ranking, duplicates and correctness benchmark. Node: validate service response and fail closed on outage; real database fixture verifies overlapping holds and price persistence. Local Windows, Prisma and full live integration tests remain required. Frontend UX, provider payments and cancellation-fee enforcement are deferred.
