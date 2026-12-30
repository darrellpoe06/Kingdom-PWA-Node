$ErrorActionPreference='SilentlyContinue'; $ProgressPreference='SilentlyContinue'
"now " + (Get-Date -Format s)
function Many($ips,$n,$wait){ $o=@{}; foreach($x in $ips){$o[$x]=@()}; foreach($r in 1..$n){ $w=@{}; foreach($x in $ips){ $w[$x]=(New-Object Net.NetworkInformation.Ping).SendPingAsync($x,$wait) }; try{[Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]$w.Values)}catch{}; foreach($x in $ips){ if($w[$x].Status -eq 'RanToCompletion' -and $w[$x].Result.Status -eq 'Success'){ $o[$x]+=$w[$x].Result.RoundtripTime } }; if($n -gt 1){Start-Sleep -Milliseconds 300} }; $o }
$k=Many @('192.168.0.1','192.168.0.115','192.168.0.122','192.168.0.136','192.168.0.137','192.168.0.100','192.168.1.73','1.1.1.1') 15 900
foreach($x in $k.Keys){ $m=$k[$x]|Measure-Object -Average -Maximum; "$x answered $($m.Count) of 15, average $([math]::Round($m.Average,1)) ms, slowest $($m.Maximum) ms" }
$a=Get-NetAdapterStatistics -Name Ethernet; Start-Sleep 10; $b=Get-NetAdapterStatistics -Name Ethernet
"in 10 s: broadcast=$($b.ReceivedBroadcastPackets-$a.ReceivedBroadcastPackets) multicast=$($b.ReceivedMulticastPackets-$a.ReceivedMulticastPackets) unicast=$($b.ReceivedUnicastPackets-$a.ReceivedUnicastPackets) errors=$($b.ReceivedPacketErrors) drops=$($b.ReceivedDiscardedPackets)"
$all=foreach($net in '192.168.0','192.168.1'){1..254|%{"$net.$_"}}; $p=Many $all 2 1200; $up=$all|?{$p[$_].Count}; "answering: " + ($up -join ' ')
Get-NetNeighbor -AddressFamily IPv4|?{$_.IPAddress -like '192.168.*' -and $_.State -in 'Reachable','Stale','Delay','Probe'}|%{"$($_.IPAddress) $($_.LinkLayerAddress) $($_.State)"}
$t0=Get-Date; "name lookup " + (Resolve-DnsName example.com -Type A -DnsOnly|select -First 1).IPAddress + " in " + [int]((Get-Date)-$t0).TotalMilliseconds + " ms"
Get-NetIPAddress -InterfaceAlias Ethernet -AddressFamily IPv4|%{"this computer $($_.IPAddress)/$($_.PrefixLength) $($_.PrefixOrigin)"}
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-NetworkProfile/Operational';StartTime=(Get-Date).AddHours(-2);Id=10000,10001} -MaxEvents 12|%{"$($_.TimeCreated.ToString('HH:mm:ss')) network $(if($_.Id -eq 10000){'connected'}else{'DISCONNECTED'})"}
