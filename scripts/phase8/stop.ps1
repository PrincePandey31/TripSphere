. "$PSScriptRoot/common.ps1"
AssertConfig
DC @('stop')
Write-Host 'Stopped Phase 8 services only. Data volumes preserved. Stop the cloudflared preview terminal separately with Ctrl+C.'
