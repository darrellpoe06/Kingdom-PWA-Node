$ErrorActionPreference='SilentlyContinue'; $ProgressPreference='SilentlyContinue'
"now " + (Get-Date -Format s)
$b='192.168.0.135'
foreach($r in 1..20){ $p=(New-Object Net.NetworkInformation.Ping).Send($b,1000); $n=Get-NetNeighbor -IPAddress $b; "$(Get-Date -Format HH:mm:ss) ping=$($p.Status) card=$($n.LinkLayerAddress) state=$($n.State)"; Start-Sleep -Milliseconds 400 }
$all=foreach($net in '192.168.0','192.168.1'){1..254|%{"$net.$_"}}
foreach($r in 1..3){ $w=foreach($x in $all){(New-Object Net.NetworkInformation.Ping).SendPingAsync($x,1000)}; try{[Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]$w)}catch{} }
"all:"; Get-NetNeighbor -AddressFamily IPv4|?{$_.IPAddress -match '^(192\.168|169\.254)\.' -and $_.LinkLayerAddress -and $_.LinkLayerAddress -notmatch '^(00-00-00-00-00-00|FF|01-)'}|%{"$($_.IPAddress) $($_.LinkLayerAddress) $($_.State)"}
"v6 yamaha:"; ping -6 -n 2 ff02::1 | Out-Null; Get-NetNeighbor -AddressFamily IPv6|?{$_.LinkLayerAddress -match '^(00-A0-DE|AC-44-F2|54-31-D4)'}|%{"$($_.IPAddress) $($_.LinkLayerAddress) $($_.State)"}
"to livestream and router, 40 pings each:"
foreach($x in '192.168.1.73','192.168.0.1','192.168.1.102'){ $ok=0;$mx=0; 1..40|%{ $p=(New-Object Net.NetworkInformation.Ping).Send($x,1000); if($p.Status -eq 'Success'){$ok++; if($p.RoundtripTime -gt $mx){$mx=$p.RoundtripTime}} }; "$x $ok of 40, slowest $mx ms" }
# later 1798688843
