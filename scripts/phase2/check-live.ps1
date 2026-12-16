$ErrorActionPreference='Stop'
$base='http://127.0.0.1:5206/api/v1'
function Call($method,$path,$body=$null,$token=$null){$a=@{Uri="$base$path";Method=$method;TimeoutSec=15};if($null -ne $body){$a.ContentType='application/json';$a.Body=$body|ConvertTo-Json -Compress};if($token){$a.Headers=@{Authorization="Bearer $token"}};Write-Host "Testing $method $path";Invoke-RestMethod @a}
function ExpectStatus($status,$method,$path,$body=$null,$token=$null){try{Call $method $path $body $token|Out-Null;throw "Expected HTTP $status on $path"}catch{if(!$_.Exception.Response -or [int]$_.Exception.Response.StatusCode -ne $status){throw}};Write-Host "PASS $status $path"}
$pw=Read-Host 'Enter demo password' -AsSecureString
$bstr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($pw)
try{
  $password=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  $t=(Call POST '/auth/login' @{email='traveler@tripsphere.example';password=$password}).data
  $m=(Call POST '/auth/login' @{email='manager@tripsphere.example';password=$password}).data
  $a=(Call POST '/auth/login' @{email='admin@tripsphere.example';password=$password}).data
  $s=(Call POST '/auth/login' @{email='support@tripsphere.example';password=$password}).data
  if($t.user.role -ne 'TRAVELER' -or $m.user.role -ne 'PROPERTY_MANAGER' -or $a.user.role -ne 'ADMIN' -or $s.user.role -ne 'SUPPORT_AGENT'){throw 'Incorrect demo roles'}
  ExpectStatus 401 GET '/reservations'
  ExpectStatus 403 GET '/management/properties' $null $t.accessToken
  ExpectStatus 403 GET '/admin/audit' $null $s.accessToken
  $managed=(Call GET '/management/properties' $null $m.accessToken).data
  if(@($managed).Count -ne 1 -or $managed[0].slug -ne 'lakeview-bhopal'){throw 'Incorrect manager scope'}
  $other=(Call GET '/properties').data|Where-Object {$_.slug -ne 'lakeview-bhopal'}|Select-Object -First 1
  if(!$other){throw 'Missing second seeded property'}
  ExpectStatus 404 PATCH "/management/properties/$($other.id)" @{name='Unauthorized edit'} $m.accessToken
  $updated=(Call POST '/auth/refresh' @{refreshToken=$t.refreshToken}).data
  ExpectStatus 401 POST '/auth/refresh' @{refreshToken=$t.refreshToken}
  if((Call GET '/auth/me' $null $updated.accessToken).data.role -ne 'TRAVELER'){throw 'Refresh failed'}
  Call POST '/auth/logout' $null $updated.accessToken|Out-Null
  ExpectStatus 401 GET '/auth/me' $null $updated.accessToken
  Call GET '/reservations' $null $s.accessToken|Out-Null
  Call GET '/admin/audit' $null $a.accessToken|Out-Null
  foreach($session in @($m,$a,$s)){Call POST '/auth/logout' $null $session.accessToken|Out-Null}
  Write-Host 'Phase 2 live auth, role, property scope, refresh and revocation checks passed.'
}finally{$password=$null;[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr);$pw.Dispose()}

