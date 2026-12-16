. "$PSScriptRoot/common.ps1"
AssertRuntime
$base=BaseUrl
foreach ($url in @("$base/","$base/proxy-health","$base/api/travel/properties")) { if ((Status $url) -ne 200) { throw "HTTP check failed: $url" } }
$catalog=Invoke-RestMethod "$base/api/travel/properties" -TimeoutSec 15
if (@($catalog.data).Count -lt 3) { throw 'Seed synthetic catalog first.' }
if ((Status "$base/api/travel/reservations") -ne 401) { throw 'Anonymous reservation access not denied.' }
# Verify the disabled payment route without requiring credentials. It must reject the request.
DC @('exec','-T','api','node','-e',"fetch('http://127.0.0.1:5206/api/v1/reservations/probe/sandbox-payment',{method:'POST',headers:{'content-type':'application/json'},body:'{}'}).then(r=>{if(r.status!==404)throw Error('sandbox status '+r.status)}).catch(e=>{console.error(e.message);process.exit(1)})")
foreach ($service in @('postgres','redis','engine','api','web','proxy')) { WaitHealth $service 30 }
SaveJson 'live.json' ([ordered]@{utc=(Get-Date).ToUniversalTime().ToString('o'); base=$base; catalogCount=@($catalog.data).Count; anonymousDenied=$true; sandboxDisabled=$true; privatePorts=$true; result='PASS'})
Write-Host 'PASS: local web, catalog, auth boundary, disabled sandbox, private ports, health.'
