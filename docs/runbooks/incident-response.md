# Incident response and recovery

1. Stop public preview using Ctrl+C in its dedicated cloudflared terminal. Do not kill all cloudflared processes.
2. Record UTC, symptoms, affected service and impact. Inspect `docker compose --env-file .env.phase8 -p tripsphere-phase8 -f compose.phase7.yml -f compose.phase8.yml ps -a` and targeted service logs. Do not publish raw logs.
3. Confirm database state before retries. Never manually mark payments successful, delete holds or truncate inventory. Use existing transactional flows. Preserve evidence and take a backup.
4. For Redis/engine loss, use `incident-drill.ps1 -ConfirmOfflineDrill` only on isolated, offline Phase 8. Recovery uses targeted start and health polling. If still unhealthy, inspect logs and stop the preview.
5. For booking overlap, stale hold, mismatched payment or cancellation/refund duplicates, run `business-regression.ps1 -ConfirmLocalDevelopment` on the original local dev database. The supplied suites exercise synthetic fixtures and clean them up. Never point them at Phase 8. Provider outage in this project is synthetic; no real gateway exists.
6. Run `backup.ps1`, then `restore-drill.ps1`. The drill checks the SHA256, restores into a unique disposable database, counts core tables and drops only that database. This is not a live point-in-time rollback. To recover a real live database, stop writes, preserve the original, restore into a new instance and validate before cutover; obtain operator approval.
7. Recheck health, regression, CI and security before reopening access.

## RCA worksheet (complete after actual drill)

| Scenario | Expected behavior | Observed evidence / root cause | Remediation / regression |
|---|---|---|---|
| Overlapping stays | Exactly one overlapping hold wins | Pending | Phase 3 concurrency |
| Expired hold | Release nights; fail pending booking | Pending | Phase 3 expiry |
| Payment mismatch | Reject signed wrong amount or conflicting outcome | Pending | Phase 6 envelope checks |
| Cancellation retry | One refund; no duplicated inventory changes | Pending | Phase 3/6 idempotency |
| Provider outage | Safe unavailable response, no false confirmation | Pending | Synthetic provider + engine outage drill |
| Redis outage | API readiness 503; recover after service restart | Pending | Phase 8 Redis drill |

Measure recovery time using actual UTC/elapsed values; do not claim an SLA or RCA until demonstrated. A network fault drill is not proof of all business failure paths.
