$ErrorActionPreference='Stop'
$api = Invoke-RestMethod 'http://127.0.0.1:5206/ready' -TimeoutSec 10
if ($api.status -ne 'ready') { throw 'API not ready' }
$engine = Invoke-RestMethod 'http://127.0.0.1:8206/ready' -TimeoutSec 10
if ($engine.status -ne 'ready') { throw 'Python not ready' }
$catalog=Invoke-RestMethod 'http://127.0.0.1:5206/api/v1/properties?destination=Bhopal' -TimeoutSec 10
if (@($catalog.data).Count -lt 1) { throw 'Seeded Bhopal property missing' }
$web=Invoke-WebRequest 'http://127.0.0.1:3206/?destination=Bhopal' -UseBasicParsing -TimeoutSec 30
if ($web.StatusCode -ne 200 -or $web.Content -notmatch 'Lakeview Retreat') { throw 'Frontend catalog check failed' }
Write-Host 'Live API, Python and frontend catalog checks passed.'
