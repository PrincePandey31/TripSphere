$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
if(!(Test-Path '.env')){throw 'Run Phase 1 setup first.'}
& docker compose up -d --wait
if($LASTEXITCODE -ne 0){throw 'Docker infrastructure failed.'}
$envPath=Join-Path (Get-Location) '.env'
$text=[IO.File]::ReadAllText($envPath)
if($text -notmatch '(?m)^PHASE6_SECRET='){
  $bytes=New-Object byte[] 32;$rng=[Security.Cryptography.RandomNumberGenerator]::Create();try{$rng.GetBytes($bytes)}finally{$rng.Dispose()}
  $key=([BitConverter]::ToString($bytes)).Replace('-','').ToLowerInvariant()
  [IO.File]::AppendAllText($envPath,"`nPHASE6_SECRET=$key`n",(New-Object System.Text.UTF8Encoding($false)))
}elseif($text -notmatch '(?m)^PHASE6_SECRET=[a-fA-F0-9]{64}\r?$'){throw 'Existing PHASE6_SECRET is invalid; do not print it.'}
Push-Location 'apps\backend'
try{& node --env-file=../../.env ./scripts/prisma.mjs migrate status;if($LASTEXITCODE -ne 0){throw 'Complete Phase 3 migrations first.'}}finally{Pop-Location}
Write-Host 'Phase 6 setup complete. No new migration or npm dependency.'
