$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
if(!(Test-Path '.env.phase7')){throw 'Run setup.ps1 first.'}
& docker compose --env-file .env.phase7 -p tripsphere-phase7 -f compose.phase7.yml build
if($LASTEXITCODE -ne 0){throw 'Image build failed.'}
& docker compose --env-file .env.phase7 -p tripsphere-phase7 -f compose.phase7.yml up -d --wait --wait-timeout 240
if($LASTEXITCODE -ne 0){throw 'Stack failed to become healthy. Inspect logs.'}
& docker compose --env-file .env.phase7 -p tripsphere-phase7 -f compose.phase7.yml ps
