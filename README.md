# TripSphere — Phase 1

Travel search, hotel inventory and reservation platform. This starter implements the database foundation, public read-only property catalog, Python service health endpoints and local PostgreSQL/Redis infrastructure. No real payments, authentication or bookings are implemented yet. All catalog data is synthetic.

## Windows prerequisites
Node.js 22+, npm, Python 3.10–3.13, Git, Docker Desktop with Compose v2. Use PowerShell. Extract the package outside `P:\TripSphere`; run `install-phase1.ps1` with the destination. It refuses to overwrite an existing nonempty project (a `.git` directory is allowed). Existing Git history is preserved.

## Setup
From `P:\TripSphere`:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\phase1\setup.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\phase1\verify.ps1
```

The setup creates `.env` with a random database password and preserves it on subsequent runs. It installs dependencies, starts database and cache, generates Prisma, applies the migration and seeds 3 properties, 6 room types, 12 physical rooms, and 720 date inventory rows on a fresh database. Rerunning seed may add new future nights, but never overwrites existing availability states. No user accounts or passwords are seeded in this phase. `npm install` creates the lockfile; commit it. The Python environment is located inside the project.

## Run three separate terminals

```powershell
cd P:\TripSphere
npm run dev:api
```

```powershell
cd P:\TripSphere
npm run dev:web
```

```powershell
cd P:\TripSphere\services\travel-engine
..\..\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8206
```

From a fourth terminal, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\phase1\check-live.ps1` from the project root. Open http://127.0.0.1:3206. API http://127.0.0.1:5206/api/v1/properties and Python docs http://127.0.0.1:8206/docs. All services are local-only. If ports are occupied, do not stop other projects: change POSTGRES_PORT and matching DATABASE_URL, REDIS_PORT and matching REDIS_URL in `.env` before first setup; for API/web/Python port conflicts, adjust the scripts/config and live-check URLs consistently. The frontend uses API_INTERNAL_URL when supplied. The default ports are proposed, not verified on your machine.

## Shutdown
Ctrl+C in the three application terminals, then `docker compose stop` in the project root. This does not delete persistent data. Do not run `docker compose down -v` unless you intentionally want to erase this project's database.

## Architecture
Next.js -> Express -> PostgreSQL (system of record). Express checks Redis readiness. FastAPI will provide pricing and recommendation logic in Phase 4. See `docs/assessments/phase-01.md` for constraints, remaining work and evidence requirements.
