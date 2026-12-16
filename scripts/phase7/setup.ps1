param([ValidateRange(1024,65535)][int]$Port=3216,[switch]$LocalSandbox)
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
if(!(Test-Path 'package-lock.json')){throw 'Commit the existing npm lockfile before building.'}
if(!(Test-Path '.env.phase7')){
  if(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue){throw 'Port already in use. Choose an unused port with -Port; no process stopped.'}
  function Hex { $b=New-Object byte[] 32;$r=[Security.Cryptography.RandomNumberGenerator]::Create();try{$r.GetBytes($b)}finally{$r.Dispose()};return ([BitConverter]::ToString($b)).Replace('-','').ToLowerInvariant() }
  $mode='production';$sandbox='false';if($LocalSandbox){$mode='development';$sandbox='true'}
  $lines=@("PHASE7_DB_PASSWORD=$(Hex)","PHASE7_JWT_SECRET=$(Hex)","PHASE7_PAYMENT_SECRET=$(Hex)","PHASE7_WEB_PORT=$Port","PHASE7_API_MODE=$mode","PHASE7_SANDBOX=$sandbox")
  [IO.File]::WriteAllLines((Join-Path (Get-Location) '.env.phase7'),$lines,(New-Object Text.UTF8Encoding($false)))
}else{Write-Host 'Existing Phase 7 configuration preserved. Port and mode arguments ignored.'}
& git check-ignore .env.phase7
if($LASTEXITCODE -ne 0){throw '.env.phase7 is not ignored. Do not commit it.'}
& docker info --format '{{.ServerVersion}}'
if($LASTEXITCODE -ne 0){throw 'Start Docker Desktop.'}
& docker compose --env-file .env.phase7 -p tripsphere-phase7 -f compose.phase7.yml config --quiet
if($LASTEXITCODE -ne 0){throw 'Compose validation failed.'}
Write-Host 'Phase 7 configuration ready; existing Phase 1 database untouched.'
