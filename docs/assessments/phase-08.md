# Phase 8 — production-like deployment and incident evidence

Assessment 14: separate Compose project, isolated database/Redis volumes and generated secrets; only loopback reverse proxy published; HTTPS preview via a manually launched Quick Tunnel after release checks. Private engine and database. Health probes, finite CSV sampling, PostgreSQL custom-format dumps and verified restores into disposable databases. Real hosting, named DNS, multi-host HA, production-grade alerting and encrypted off-host backups remain future work.

Assessment 15: local Phase 3 and 6 integration suites cover concurrent overlapping holds, expiry, payment mismatch, duplicate/late callbacks, failed payment and idempotent cancellation/refund. Phase 8 incident script observes Redis readiness failure and engine network outage, then restores services. It does not prove a real external provider outage, cancellation crash mid-transaction, or actual RCA; record observed evidence and hypotheses in the runbook. Do not run destructive drills while the preview is public.

Required evidence: CI run for exact revision, local test logs, screenshot of HTTPS preview, health samples, backup SHA256 and restore counts, incident duration and observed errors, redacted API documentation, and a short demo recording. Do not commit database dumps, environment files, raw logs containing secrets or real user data.
