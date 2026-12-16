$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$port=(Get-Content .env.phase7|Where-Object{$_ -match '^PHASE7_WEB_PORT=\d+$'}|Select-Object -Last 1).Split('=')[1]
$base="http://127.0.0.1:$port"
$c=@('compose','--env-file','.env.phase7','-p','tripsphere-phase7','-f','compose.phase7.yml')
& docker @c exec -T api node -e "fetch('http://127.0.0.1:5206/ready').then(async r=>{if(!r.ok||(await r.json()).status!=='ready')process.exit(1)}).catch(()=>process.exit(1))"
if($LASTEXITCODE -ne 0){throw 'API readiness failed.'}
& docker @c exec -T engine python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8206/ready',timeout=5)"
if($LASTEXITCODE -ne 0){throw 'Engine readiness failed.'}
if((Invoke-WebRequest "$base/" -UseBasicParsing).StatusCode -ne 200){throw 'Web failed.'}
$catalog=Invoke-RestMethod "$base/api/travel/properties"
if(@($catalog.data).Count -lt 3){throw 'Seed demo catalog first.'}
Write-Host "Phase 7 proxy, API, engine and seeded catalog checks passed at $base"
