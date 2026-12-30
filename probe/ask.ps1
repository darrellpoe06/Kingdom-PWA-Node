$ErrorActionPreference='SilentlyContinue'; $ProgressPreference='SilentlyContinue'
"now " + (Get-Date -Format s)
function Many($ips,$n,$wait){ $o=@{}; foreach($x in $ips){$o[$x]=@()}; foreach($r in 1..$n){ $w=@{}; foreach($x in $ips){ $w[$x]=(New-Object Net.NetworkInformation.Ping).SendPingAsync($x,$wait) }; try{[Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]$w.Values)}catch{}; foreach($x in $ips){ if($w[$x].Status -eq 'RanToCompletion' -and $w[$x].Result.Status -eq 'Success'){ $o[$x]+=$w[$x].Result.RoundtripTime } }; if($n -gt 1){Start-Sleep -Milliseconds 300} }; $o }
$k=Many @('192.168.0.135','192.168.1.102','192.168.1.73','192.168.0.1') 10 900
foreach($x in $k.Keys){ "$x answered $($k[$x].Count) of 10" }
"arp .135: " + ((& arp -a 192.168.0.135) -join ' ')
$all=foreach($net in '192.168.0','192.168.1'){1..254|%{"$net.$_"}}; [void](Many $all 2 1000)
$n=Get-NetNeighbor -AddressFamily IPv4|?{$_.IPAddress -like '192.168.*' -and $_.LinkLayerAddress -notmatch '^(00-00-00-00-00-00|FF|01-)' -and $_.LinkLayerAddress}
"yamaha cards (00-A0-DE, AC-44-F2, 54-31-D4):"; $n|?{$_.LinkLayerAddress -match '^(00-A0-DE|AC-44-F2|54-31-D4)'}|%{"$($_.IPAddress) $($_.LinkLayerAddress) $($_.State)"}
"all: "; $n|%{"$($_.IPAddress) $($_.LinkLayerAddress) $($_.State)"}
"answering on the console's own door (49280) or 50000-ish:"
$h=@($n.IPAddress)+'192.168.0.135'|Select-Object -Unique; $c=foreach($x in $h){foreach($q in 49280,50000,8000,4455){$s=New-Object Net.Sockets.TcpClient; [pscustomobject]@{x=$x;q=$q;s=$s;t=$s.ConnectAsync($x,$q)}}}; Start-Sleep 5
foreach($z in $c){ if($z.t.Status -eq 'RanToCompletion'){ "$($z.x) port $($z.q) open" }; $z.s.Close() }
"programs here: " + ((Get-ItemProperty HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*,HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*|? DisplayName -match 'yamaha|TF|OBS|dante|steinberg'|% DisplayName|Sort-Object -Unique) -join '; ')
"usb audio here: " + ((Get-PnpDevice -Class MEDIA -PresentOnly|% FriendlyName) -join '; ')
# again 1798670653
