param([Parameter(Mandatory=$true)][string]$RunId,[string]$Cloudflared='P:\cloudflared\cloudflared.exe')
. "$PSScriptRoot/common.ps1"
if (!(Test-Path -LiteralPath $Cloudflared)) { throw 'Pass the path to your installed cloudflared executable.' }
Native 'powershell' @('-NoProfile','-ExecutionPolicy','Bypass','-File','scripts/phase8/release-check.ps1','-RunId',$RunId)
Write-Host 'Copy the HTTPS URL from cloudflared output; configure it in another terminal using set-origin.ps1. Ctrl+C stops only this preview tunnel.'
Native $Cloudflared @('tunnel','--protocol','http2','--url',(BaseUrl))
