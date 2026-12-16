$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$base='http://127.0.0.1:5206/api/v1'
$cred=Get-Credential -UserName 'traveler@tripsphere.example' -Message 'TripSphere local demo password'
$login=Invoke-RestMethod "$base/auth/login" -Method Post -ContentType 'application/json' -Body (@{email=$cred.UserName;password=$cred.GetNetworkCredential().Password}|ConvertTo-Json)
Remove-Variable cred
$headers=@{Authorization="Bearer $($login.data.accessToken)"}
function Call([string]$method,[string]$path,$body=$null){
 Write-Host "Testing $method $path"
 $argsMap=@{Uri="$base/$path";Method=$method;Headers=$headers;TimeoutSec=30}
 if($null -ne $body){$argsMap.ContentType='application/json';$argsMap.Body=($body|ConvertTo-Json -Depth 5 -Compress)}
 Invoke-RestMethod @argsMap
}
try{
 $start=(Get-Date).AddDays(4).ToString('yyyy-MM-dd');$end=(Get-Date).AddDays(6).ToString('yyyy-MM-dd')
 $list=Call GET "travel/recommendations?checkIn=$start&checkOut=$end&guests=2"
 $room=$list.data.results|Select-Object -First 1;if(!$room){throw 'No demo inventory. Check seed dates.'}
 $hold=Call POST 'holds' @{roomTypeId=$room.room_type_id;checkIn=$start;checkOut=$end;guests=2;requestId=[guid]::NewGuid().ToString()}
 $booking=Call POST "holds/$($hold.data.id)/checkout"
 $ref=$booking.data.reference
 $p=Call POST "reservations/$ref/sandbox-payment" @{outcome='SUCCEEDED'};if($p.data.status -ne 'CONFIRMED'){throw 'Payment did not confirm.'}
 $retry=Call POST "reservations/$ref/sandbox-payment" @{outcome='SUCCEEDED'};if(!$retry.data.duplicate){throw 'Retry was not idempotent.'}
 $history=Call GET "reservations/$ref/payments";if(@($history.data).Count -ne 1){throw 'Expected exactly one payment.'}
 $cancel=Call POST "reservations/$ref/cancel";if($cancel.data.status -ne 'CANCELLED'){throw 'Cancellation failed.'}
 $h2=Call POST 'holds' @{roomTypeId=$room.room_type_id;checkIn=$start;checkOut=$end;guests=2;requestId=[guid]::NewGuid().ToString()}
 $r2=Call POST "holds/$($h2.data.id)/checkout"
 $decline=Call POST "reservations/$($r2.data.reference)/sandbox-payment" @{outcome='FAILED'};if($decline.data.status -ne 'FAILED'){throw 'Decline did not fail booking.'}
 try{$null=Invoke-RestMethod "$base/webhooks/sandbox" -Method Post -ContentType 'application/json' -Body (@{payload='abc';signature=('0'*64)}|ConvertTo-Json);throw 'Invalid webhook accepted.'}catch{if(!$_.Exception.Response -or [int]$_.Exception.Response.StatusCode -ne 401){throw}}
 $geo=Call GET 'travel/geocode?destination=Bhopal';if($geo.data.source -ne 'synthetic-city-center'){throw 'Geocode mismatch.'}
 $n=Call GET 'notifications';if(!($n.data|Where-Object{$_.action -eq 'PHASE6_PAYMENT_SUCCEEDED'})){throw 'Notification not recorded.'}
 $refundReady=$false
 for($i=0;$i -lt 12;$i++){ $history=Call GET "reservations/$ref/payments";if($history.data[0].refunds[0].status -eq 'SUCCEEDED'){$refundReady=$true;break};Start-Sleep -Seconds 3 }
 if(!$refundReady){throw 'Refund worker not verified.'}
 Write-Host 'Phase 6 live success, decline, duplicate, cancellation, refund, webhook rejection and notifications passed.'
}finally{try{$null=Call POST 'auth/logout'}catch{Write-Warning 'Logout could not be verified.'}}
