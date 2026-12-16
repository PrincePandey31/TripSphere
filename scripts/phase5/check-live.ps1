$ErrorActionPreference='Stop'
$web='http://127.0.0.1:3206';$base="$web/api/travel"
$page=Invoke-WebRequest $web -UseBasicParsing -TimeoutSec 15
if($page.StatusCode -ne 200 -or $page.Content -notmatch 'TripSphere'){throw 'Frontend unavailable.'}
$catalog=Invoke-RestMethod "$base/properties" -TimeoutSec 15
if(!$catalog.data){throw 'Catalog unavailable.'}
$start=(Get-Date).AddDays(2).ToString('yyyy-MM-dd');$end=(Get-Date).AddDays(4).ToString('yyyy-MM-dd')
$rank=Invoke-RestMethod "$base/travel/recommendations?checkIn=$start&checkOut=$end&guests=2" -TimeoutSec 30
if(!$rank.data.results){throw 'No matching inventory. Verify inventory dates and engine.'}
$room=$rank.data.results[0]
$quote=Invoke-RestMethod "$base/travel/quote?roomTypeId=$($room.room_type_id)&checkIn=$start&checkOut=$end&guests=2" -TimeoutSec 15
if(!$quote.meta.holdPricingEnabled){throw 'Start API with Phase 4 start-api.ps1.'}
$secure=Read-Host 'Enter existing traveler demo password' -AsSecureString
$cred=New-Object System.Management.Automation.PSCredential('traveler@tripsphere.example',$secure)
$login=$null;$hold=$null;$reservation=$null;$headers=$null
try{
  $login=Invoke-RestMethod "$base/auth/login" -Method Post -ContentType 'application/json' -Body (@{email=$cred.UserName;password=$cred.GetNetworkCredential().Password}|ConvertTo-Json) -TimeoutSec 30
  $headers=@{Authorization="Bearer $($login.data.accessToken)"}
  $me=Invoke-RestMethod "$base/auth/me" -Headers $headers -TimeoutSec 15
  if($me.data.role -ne 'TRAVELER'){throw 'Traveler authentication failed.'}
  $body=@{roomTypeId=$room.room_type_id;checkIn=$start;checkOut=$end;guests=2;requestId=[guid]::NewGuid().ToString()}|ConvertTo-Json
  $hold=Invoke-RestMethod "$base/holds" -Method Post -Headers $headers -ContentType 'application/json' -Body $body -TimeoutSec 30
  if($hold.data.status -ne 'ACTIVE'){throw 'Hold was not active.'}
  $reservation=Invoke-RestMethod "$base/holds/$($hold.data.id)/checkout" -Method Post -Headers $headers -TimeoutSec 30
  if($reservation.data.status -ne 'PENDING_PAYMENT'){throw 'Unexpected checkout status.'}
  $read=Invoke-RestMethod "$base/reservations/$($reservation.data.reference)" -Headers $headers -TimeoutSec 15
  if($read.data.reference -ne $reservation.data.reference){throw 'Reservation lookup failed.'}
  $cancel=Invoke-RestMethod "$base/reservations/$($reservation.data.reference)/cancel" -Method Post -Headers $headers -TimeoutSec 30
  if($cancel.data.status -ne 'CANCELLED'){throw 'Cancellation failed.'}
  $hold=$null;$reservation=$null
  Write-Host 'Phase 5 live frontend proxy, search, login, hold, checkout, itinerary and cancellation checks passed.'
}finally{
  if($headers){
    if($reservation){try{Invoke-RestMethod "$base/reservations/$($reservation.data.reference)/cancel" -Method Post -Headers $headers -TimeoutSec 15|Out-Null}catch{Write-Warning 'Test reservation cleanup failed; inspect the traveler dashboard.'}}
    elseif($hold){try{Invoke-RestMethod "$base/holds/$($hold.data.id)" -Method Delete -Headers $headers -TimeoutSec 15|Out-Null}catch{Write-Warning 'Hold cleanup failed; inspect inventory or wait for expiry.'}}
    try{Invoke-RestMethod "$base/auth/logout" -Method Post -Headers $headers -TimeoutSec 15|Out-Null}catch{Write-Warning 'Logout failed.'}
  }
  Remove-Variable cred,secure,login,headers -ErrorAction SilentlyContinue
}
