$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$Exe,[string[]]$ArgsList){ & $Exe @ArgsList; if($LASTEXITCODE -ne 0){throw "$Exe failed ($LASTEXITCODE)"} }
if(!(Test-Path '.env')){throw 'Phase 1 .env missing. Complete Phase 1 first.'}
if(!(Test-Path 'node_modules\prisma\build\index.js')){throw 'Phase 1 dependencies missing. Restore them first.'}
if(!(Select-String -Path '.env' -Pattern '^JWT_SECRET=' -Quiet)){
  $secret=(& node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))")
  if($LASTEXITCODE -ne 0 -or $secret -notmatch '^[0-9a-f]{64}$'){throw 'Secret generation failed'}
  Add-Content -Path '.env' -Value "`r`nJWT_SECRET=$secret" -Encoding ascii
}
Remove-Item Env:JWT_SECRET -ErrorAction SilentlyContinue
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Run 'docker' @('compose','up','-d','--wait')
Run 'npm.cmd' @('run','db:generate')
Run 'npm.cmd' @('run','db:migrate')
Write-Host 'Phase 2 schema ready. Run seed-demo.ps1 then verify.ps1.'
