$ErrorActionPreference='Stop'
$base='http://127.0.0.1:5206/api/v1'
$ready=Invoke-RestMethod 'http://127.0.0.1:5206/ready' -TimeoutSec 5
if($ready.status -ne 'ready'){throw 'API not ready.'}
$checkIn=(Get-Date).AddDays(2).ToString('yyyy-MM-dd');$checkOut=(Get-Date).AddDays(4).ToString('yyyy-MM-dd')
$rank=Invoke-RestMethod "$base/travel/recommendations?checkIn=$checkIn&checkOut=$checkOut&guests=2" -TimeoutSec 10
if(!$rank.data.results -or $rank.data.results.Count -lt 1){throw 'No available inventory. Verify seed dates and inventory.'}
$row=$rank.data.results[0]
$quote=Invoke-RestMethod "$base/travel/quote?roomTypeId=$($row.room_type_id)&checkIn=$checkIn&checkOut=$checkOut&guests=2" -TimeoutSec 10
if(!$quote.meta.holdPricingEnabled){throw 'Restart the API with scripts/phase4/start-api.ps1.'}
if([decimal]$quote.data.total -ne [decimal]$row.quote.total){throw 'Quote changed during search; retry when inventory is stable.'}
$rank.data.results | Select-Object property_name,room_type_name,available_rooms,score,@{Name='TotalINR';Expression={$_.quote.total}} | Format-Table
$rank.data.destinations | Format-Table
$quote.data | Format-List
Write-Host 'Phase 4 live ranking, availability and pricing checks passed.'
