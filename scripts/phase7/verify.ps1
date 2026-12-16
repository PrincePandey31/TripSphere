$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$exe,[string[]]$a){& $exe @a;if($LASTEXITCODE -ne 0){throw "$exe failed ($LASTEXITCODE)"}}
Run 'powershell' @('-NoProfile','-ExecutionPolicy','Bypass','-File','scripts/phase6/verify.ps1')
Run 'node' @('scripts/phase7/verify-docs.mjs')
Run 'npm.cmd' @('audit','--audit-level=high')
Write-Host 'Local regression and npm security gate passed. Run isolated browser tests separately.'
