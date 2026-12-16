# Phase 5 — Travel frontend

Assessment 01 implementation: responsive Next.js single-page workspace, date/guest/budget search, ranked availability, property details, room selection, final held quote, pending checkout, itinerary and cancellation, registration/login and role-scoped property, support and admin dashboards. TanStack Query caches only public catalog/search data. Private data and access/refresh tokens are held in memory; reload clears them. The backend remains the authorization boundary. The Next route handler forwards only allowlisted methods/routes to the fixed API_INTERNAL_URL (default 127.0.0.1:5206), forwards bearer authorization, caps request bodies and excludes the payment simulator. Set WEB_ORIGIN to the externally visible HTTPS origin for later deployments. Never log tokens. Backend rate limiting sees the proxy address; per-client trusted proxy design is deferred to deployment. Do not expose this local demo publicly yet.

## Run and verify
Start Docker, Phase 4 engine and API, then `npm.cmd run dev:web`. Run `scripts/phase5/verify.ps1` with frontend dev server stopped and `scripts/phase5/check-live.ps1` after startup. Live check creates and cancels a synthetic pending reservation (audit history remains). Run prior phase integration tests as separate gates. No real payments; the payment step is pending, not simulated as success.

## Browser evidence checklist
1. At 3206 search Bhopal for 2 guests, dates within seed range; verify ranked prices and details.
2. Try reversed dates and impossible budget; confirm validation/empty state.
3. Sign in as traveler, choose room, hold, review final price, checkout, see PENDING_PAYMENT in dashboard, cancel, verify released inventory by repeating search.
4. Release a separate hold; check expired hold cannot be checked out. On reload, sign in again; pending reservation remains in dashboard; unconverted holds expire server-side.
5. Sign in as manager, verify assigned property, edit demo description/rate, restore original value. Confirm unrelated property edit denied by backend test. Support sees booking summaries; admin sees audit records. Sign out and confirm private state clears.
6. Check mobile viewport, keyboard focus, network interruption, expired token refresh and 429 errors. Capture actual screenshots and test output, not fabricated evidence.

## Limitations
No Playwright or React Testing Library installed in this phase; automated tests cover pure frontend contracts and live HTTP proxy, not browser interaction. Browser checks remain manual until Phase 7. Hotel artwork is decorative CSS, not actual property photos. Inventory write/calendar endpoints, guest identity capture, provider checkout/refunds, and itinerary export are not implemented yet. Dashboard counts represent only displayed page. Management list capped at 50 properties; audit list capped at 20 events. In-memory auth loses session on reload; hold expiry releases abandoned rooms. The project is not production ready. Earlier Phase 2/3 verification failures must be resolved. No database schema changes or npm dependency changes.
