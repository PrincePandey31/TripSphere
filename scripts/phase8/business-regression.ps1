param([switch]$ConfirmLocalDevelopment)
. "$PSScriptRoot/common.ps1"
if (!$ConfirmLocalDevelopment) { throw 'Start the original local database and engine, stop host API/web, and pass -ConfirmLocalDevelopment. Never run against Phase 8.' }
New-Item -ItemType Directory -Force -Path $Evidence | Out-Null
$log=Join-Path $Evidence 'business-regression.log'
# Existing tests enforce loopback:5548 and reject NODE_ENV=production.
& powershell -NoProfile -ExecutionPolicy Bypass -File scripts/phase7/verify.ps1 2>&1 | Tee-Object -FilePath $log
if ($LASTEXITCODE -ne 0) { throw 'Business regression failed; do not mark incident assessment complete.' }
SaveJson 'business-regression.json' ([ordered]@{utc=(Get-Date).ToUniversalTime().ToString('o'); revision=(Native 'git' @('rev-parse','HEAD')|Out-String).Trim(); result='PASS'; scope='local Phase 1 database and Phase 6 engine, not production'})
