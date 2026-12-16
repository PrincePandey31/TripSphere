param([Parameter(Mandatory=$true)][string]$Origin)
. "$PSScriptRoot/common.ps1"
AssertRuntime
if ($Origin -notmatch '^https://[a-zA-Z0-9-]+\.trycloudflare\.com/?$') { throw 'Supply the exact HTTPS Quick Tunnel origin without a path.' }
$Origin=$Origin.TrimEnd('/')
$lines=@(Get-Content -LiteralPath $EnvFile|ForEach-Object{if($_ -match '^PHASE8_WEB_ORIGIN='){"PHASE8_WEB_ORIGIN=$Origin"}else{$_}})
[IO.File]::WriteAllLines($EnvFile,[string[]]$lines,(New-Object Text.UTF8Encoding($false)))
DC @('up','-d','--no-deps','--force-recreate','web')
WaitHealth 'web'
# Nginx resolves upstream web at startup; restart only this project's proxy after recreation.
DC @('restart','proxy'); WaitHealth 'proxy'
if ((Status "$Origin/") -ne 200 -or (Status "$Origin/api/travel/properties") -ne 200) { throw 'Public endpoint did not pass verification. Stop preview and inspect tunnel.' }
SaveJson 'public-preview.json' ([ordered]@{utc=(Get-Date).ToUniversalTime().ToString('o'); url=$Origin; result='PASS'; scope='temporary public GET verification'})
Write-Host "Preview URL: $Origin"
