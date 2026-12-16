$ErrorActionPreference='Stop'
$base='http://127.0.0.1:5206/api/v1'
function Call($method,$path,$body=$null,$token=$null){
  Write-Host "Testing $method $path"
  $argsMap=@{Uri="$base$path";Method=$method;TimeoutSec=25}
  if($null -ne $body){$argsMap.ContentType='application/json';$argsMap.Body=$body|ConvertTo-Json -Depth 5 -Compress}
  if($token){$argsMap.Headers=@{Authorization="Bearer $token"}}
  Invoke-RestMethod @argsMap
}
$pw=Read-Host 'Enter traveler demo password' -AsSecureString
$bstr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($pw)
$t=$null;$holdId=$null;$completed=$false
try{
  $password=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  $t=(Call POST '/auth/login' @{email='traveler@tripsphere.example';password=$password}).data.accessToken
  $password=$null
  if(!$t){throw 'Phase 2 login failed'}
  $p=(Call GET '/properties').data|Where-Object {$_.slug -eq 'lakeview-bhopal'}|Select-Object -First 1
  if(!$p){throw 'Demo property missing'}
  $start=[DateTime]::UtcNow.AddDays(3).ToString('yyyy-MM-dd');$end=[DateTime]::UtcNow.AddDays(5).ToString('yyyy-MM-dd')
  $rt=(Call GET "/properties/$($p.id)/availability?checkIn=$start&checkOut=$end&guests=2").data|Where-Object {$_.availableRooms -gt 0}|Select-Object -First 1
  if(!$rt){throw 'No demo availability for test dates'}
  $holdId=[guid]::NewGuid().ToString()
  $body=@{roomTypeId=$rt.id;checkIn=$start;checkOut=$end;guests=2;requestId=$holdId}
  $h=(Call POST '/holds' $body $t).data
  if($h.status -ne 'ACTIVE'){throw 'Hold not active'}
  $h2=(Call POST '/holds' $body $t).data
  if($h.id -ne $h2.id){throw 'Hold retry not idempotent'}
  $r=(Call POST "/holds/$holdId/checkout" $null $t).data
  $r2=(Call POST "/holds/$holdId/checkout" $null $t).data
  if($r.status -ne 'PENDING_PAYMENT' -or $r.id -ne $r2.id){throw 'Checkout failed'}
  $c=(Call POST "/reservations/$($r.reference)/cancel" $null $t).data
  if($c.status -ne 'CANCELLED'){throw 'Cancellation failed'}
  $completed=$true
  Write-Host 'Phase 3 live hold, checkout, retry and cancellation checks passed.'
}finally{
  if($t){
    if($holdId -and !$completed){try{Call DELETE "/holds/$holdId" $null $t|Out-Null}catch{Write-Warning 'Hold cleanup failed; automatic expiry remains active.'}}
    try{Call POST '/auth/logout' $null $t|Out-Null}catch{Write-Warning 'Logout failed'}
  }
  $password=$null;[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr);$pw.Dispose()
}
