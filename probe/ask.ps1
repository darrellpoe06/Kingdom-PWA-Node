$ErrorActionPreference='SilentlyContinue'; $ProgressPreference='SilentlyContinue'
function H($t){ "`n== $t" }
H 'who'; $me=[Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
"admin=" + $me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator) + " host=$env:COMPUTERNAME now=" + (Get-Date -Format s) + " up since " + (Get-CimInstance Win32_OperatingSystem).LastBootUpTime.ToString('s')
$c=Get-CimInstance Win32_ComputerSystem; "ram GB=" + [int]($c.TotalPhysicalMemory/1GB) + " cpu=" + (Get-CimInstance Win32_Processor).Name
Get-PSDrive -PSProvider FileSystem | % { "drive $($_.Name) free=$([int]($_.Free/1GB)) used=$([int]($_.Used/1GB))" }
& nvidia-smi --query-gpu=name,driver_version,memory.used,memory.total,utilization.gpu --format=csv,noheader
H 'the key this computer uses for the others in the booth'; $kf="$env:USERPROFILE\.ssh\church-hands"; if(-not(Test-Path $kf)){ New-Item -ItemType Directory -Force "$env:USERPROFILE\.ssh"|Out-Null; cmd /c "ssh-keygen -q -t ed25519 -N """" -C church-hands -f ""$kf""" }; Get-Content "$kf.pub"
H 'programs'; (Get-ItemProperty HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*,HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\* | ? DisplayName | % { "$($_.DisplayName) $($_.DisplayVersion)" } | Sort-Object -Unique) -join '; '
H 'store apps'; (Get-AppxPackage -AllUsers | ? Name -match 'Claude|Python|Terminal|WSL|Ollama' | % Name | Sort-Object -Unique) -join '; '
H 'who has a folder'; (Get-ChildItem C:\Users -Directory | % Name) -join ', '
H 'services'; Get-Service | ? { $_.Name -match 'ollama|docker|wsl|LxssManager|Tailscale|sshd|RustDesk|Blackmagic|TeamViewer|AnyDesk' } | % { "$($_.Name) $($_.Status) $($_.StartType)" }
H 'running'; (Get-Process | ? { $_.Name -match 'obs|claude|ollama|docker|python|node|chrome|ATEM|proclaim|nova|vlc|rustdesk|anydesk|teamviewer' } | Group-Object Name | % { "$($_.Name) x$($_.Count)" }) -join '; '
H 'wsl'; & wsl.exe --status 2>&1 | % { ($_ -replace "`0",'') } | ? { $_ } | select -First 6
H 'listening'; (Get-NetTCPConnection -State Listen | ? LocalAddress -notmatch '^(127|::1)' | % { "$($_.LocalPort)/" + (Get-Process -Id $_.OwningProcess).Name } | Sort-Object -Unique) -join '; '
H 'tasks'; Get-ScheduledTask | ? TaskPath -notlike '\Microsoft\*' | % { "$($_.TaskName) $($_.State)" }
H 'NETWORK adapters'; Get-NetAdapter | % { "$($_.Name) | $($_.InterfaceDescription) | $($_.Status) | $($_.LinkSpeed) | media=$($_.MediaConnectionState)" }
Get-NetIPAddress -AddressFamily IPv4 | ? IPAddress -ne '127.0.0.1' | % { "$($_.InterfaceAlias) $($_.IPAddress)/$($_.PrefixLength) $($_.PrefixOrigin) $($_.AddressState)" }
Get-NetIPConfiguration | % { "$($_.InterfaceAlias) gw=$($_.IPv4DefaultGateway.NextHop) dns=$($_.DNSServer.ServerAddresses -join ',')" }
& ipconfig /all | Select-String 'DHCP Server|Lease|DHCP Enabled|Autoconfiguration IPv4'  | % { $_.Line.Trim() }
H 'errors on the cards'; Get-NetAdapterStatistics | % { "$($_.Name) inErr=$($_.ReceivedPacketErrors) inDrop=$($_.ReceivedDiscardedPackets) outErr=$($_.OutboundPacketErrors) bcastIn=$($_.ReceivedBroadcastPackets) mcastIn=$($_.ReceivedMulticastPackets) ucastIn=$($_.ReceivedUnicastPackets)" }
$s1=Get-NetAdapterStatistics; Start-Sleep 10; $s2=Get-NetAdapterStatistics
foreach($a in $s2){ $b=$s1 | ? Name -eq $a.Name; "in 10 s: $($a.Name) broadcast=$($a.ReceivedBroadcastPackets-$b.ReceivedBroadcastPackets) multicast=$($a.ReceivedMulticastPackets-$b.ReceivedMulticastPackets) unicast=$($a.ReceivedUnicastPackets-$b.ReceivedUnicastPackets)" }
H 'steady?'; $gw=(Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Sort-Object RouteMetric | select -First 1).NextHop
function Many($ips,$n,$wait){ $o=@{}; foreach($x in $ips){$o[$x]=@()}; foreach($r in 1..$n){ $w=@{}; foreach($x in $ips){ $w[$x]=(New-Object Net.NetworkInformation.Ping).SendPingAsync($x,$wait) }; try{[Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]$w.Values)}catch{}; foreach($x in $ips){ if($w[$x].Status -eq 'RanToCompletion' -and $w[$x].Result.Status -eq 'Success'){ $o[$x]+=$w[$x].Result.RoundtripTime } }; if($n -gt 1){Start-Sleep -Milliseconds 400} }; $o }
$k=Many (@($gw,'192.168.0.1','192.168.1.1','192.168.1.73','192.168.0.44','192.168.0.136','192.168.0.137','192.168.0.239','192.168.0.245','192.168.1.200','1.1.1.1')|Select-Object -Unique) 25 900
foreach($x in $k.Keys){ $m=$k[$x]|Measure-Object -Average -Maximum; "$x answered $($m.Count) of 25, average $([math]::Round($m.Average,1)) ms, slowest $($m.Maximum) ms" }
foreach($i in 1..3){ $t0=Get-Date; $n=(Resolve-DnsName example.com -Type A -DnsOnly | select -First 1).IPAddress; "name lookup $i = $n in $([int]((Get-Date)-$t0).TotalMilliseconds) ms" }
H 'every address that answers'; $all=foreach($net in '192.168.0','192.168.1'){1..254|%{"$net.$_"}}; $p=Many $all 2 1200; $up=$all|?{$p[$_].Count}; "$(@($up|?{$_ -like '192.168.0.*'}).Count) on 192.168.0, $(@($up|?{$_ -like '192.168.1.*'}).Count) on 192.168.1"
$arp=@{}; Get-NetNeighbor -AddressFamily IPv4|?{$_.LinkLayerAddress -notmatch '^(00-00-00-00-00-00|FF|01-00-5E)' -and $_.LinkLayerAddress}|%{$arp[$_.IPAddress]=$_.LinkLayerAddress}
$hosts=@($up)+@($arp.Keys|?{$_ -match '^192\.168\.[01]\.' -and $_ -notin $up})
$ports=22,23,80,443,445,554,3389,5900,5960,8000,8080,8443,9990,49152,62078
$c=foreach($x in $hosts){foreach($q in $ports){$s=New-Object Net.Sockets.TcpClient; [pscustomobject]@{x=$x;q=$q;s=$s;t=$s.ConnectAsync($x,$q)}}}; Start-Sleep 5
$open=@{}; foreach($z in $c){ if($z.t.Status -eq 'RanToCompletion'){ $open[$z.x]=@($open[$z.x])+$z.q }; $z.s.Close() }
[Net.ServicePointManager]::ServerCertificateValidationCallback={$true}; [Net.ServicePointManager]::SecurityProtocol='Tls,Tls11,Tls12'
foreach($x in $hosts|Sort-Object {[version]$_}){ $o=@($open[$x]|?{$_}); $t=''; $q=$o|?{$_ -in 80,443,8080,8443}|select -First 1
 if($q){ $u=$(if($q -in 443,8443){'https'}else{'http'})+"://${x}:$q/"; try{ $r=Invoke-WebRequest $u -UseBasicParsing -TimeoutSec 5; $h=$r.Content; $sv=$r.Headers['Server'] }catch{ $h=''; $sv=''; if($_.Exception.Response){ $sv=[string]$_.Exception.Response.Headers['Server']+' '+[string]$_.Exception.Response.Headers['WWW-Authenticate']+' HTTP '+[int]$_.Exception.Response.StatusCode } }
  $t="web: "+([regex]::Match($h,'(?is)<title>(.*?)</title>').Groups[1].Value -replace '\s+',' ').Trim()+" | "+$sv+" | "+((([regex]::Matches($h,'(?i)\b(GS|JGS|FS|JFS|GSM|XS|M4)\d{2,4}[A-Z0-9-]*|PowerConnect[^<"]{0,20}|Dell[^<"]{0,20}|N\d{4}[A-Z]*'))|%{$_.Value}|Select-Object -Unique -First 4) -join ',') }
 $nm=''; try{ $d=[Net.Dns]::GetHostEntryAsync($x); if($d.Wait(700)){$nm=$d.Result.HostName} }catch{}
 "$x | $($arp[$x]) | $nm | ports $($o -join ',') | $t" }
H 'one card answering for several addresses'; $arp.GetEnumerator()|Group-Object Value|? Count -gt 1|%{ "$($_.Name): "+($_.Group.Key -join ', ') }
H 'Netgear, asked who they are'
$mac=(Get-NetAdapter|?{$_.Status -eq 'Up' -and $_.HardwareInterface}|select -First 1).MacAddress -split '-'|%{[Convert]::ToByte($_,16)}
foreach($pp in @(63321,63322),@(63323,63324)){ try{ $me=(Get-NetIPAddress -AddressFamily IPv4|? IPAddress -like '192.168.*'|select -First 1).IPAddress; $uc=New-Object Net.Sockets.UdpClient (New-Object Net.IPEndPoint ([Net.IPAddress]::Parse($me),$pp[0])); $uc.EnableBroadcast=$true; $uc.Client.ReceiveTimeout=3000
 $b=[byte[]](1,1,0,0,0,0,0,0)+[byte[]]$mac+[byte[]](0,0,0,0,0,0)+[byte[]](0,0,0,1)+[Text.Encoding]::ASCII.GetBytes('NSDP')+[byte[]](0,0,0,0)+[byte[]](0,1,0,0, 0,3,0,0, 0,4,0,0, 0,6,0,0, 0,13,0,0, 0x78,0,0,0, 255,255,0,0)
 foreach($to in '255.255.255.255','192.168.1.255','192.168.0.255','192.168.0.136','192.168.0.137'){ [void]$uc.Send($b,$b.Length,$to,$pp[1]) }
 while($true){ $e=New-Object Net.IPEndPoint ([Net.IPAddress]::Any,0); $r=$uc.Receive([ref]$e); $o=@("from $($e.Address)"); $at=32; while($at+4 -le $r.Length){ $tag=$r[$at]*256+$r[$at+1]; $len=$r[$at+2]*256+$r[$at+3]; if($tag -eq 65535){break}; if($len){ $v=$r[($at+4)..($at+3+$len)]; $o+=$(switch($tag){1{'model='+[Text.Encoding]::ASCII.GetString($v)}3{'name='+[Text.Encoding]::ASCII.GetString($v)}4{'mac='+(($v|%{$_.ToString('X2')}) -join '-')}6{'ip='+($v -join '.')}13{'firmware='+[Text.Encoding]::ASCII.GetString($v)}30720{'serial='+(($v|%{$_.ToString('X2')}) -join '')}default{''}}) }; $at+=4+$len }; $o -join ' ' } }catch{ "port $($pp[0]): no more answers ("+$_.Exception.InnerException.Message+")" }finally{ if($uc){$uc.Close()} } }
H 'the road to the other network'; & tracert -d -h 4 -w 700 192.168.0.136 | ?{$_ -match '\d'}
H 'what Windows wrote down, last 3 days'
foreach($q in @(@{LogName='System';ProviderName='Tcpip'},@{LogName='System';ProviderName='Microsoft-Windows-DHCP-Client'},@{LogName='System';ProviderName='Microsoft-Windows-Dhcp-Client'},@{LogName='System';ProviderName='Microsoft-Windows-DNS-Client'},@{LogName='System';ProviderName='Microsoft-Windows-NDIS'},@{LogName='System';ProviderName='e1dexpress'},@{LogName='System';ProviderName='rt640x64'},@{LogName='System';ProviderName='e2fexpress'},@{LogName='System';ProviderName='Netwtw14'})){ $q.StartTime=(Get-Date).AddDays(-3); Get-WinEvent -FilterHashtable $q -MaxEvents 12 | % { "$($_.TimeCreated.ToString('MM-dd HH:mm:ss')) $($_.ProviderName) $($_.Id) " + (($_.Message -replace '\s+',' ')[0..200] -join '') } }
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-NetworkProfile/Operational';StartTime=(Get-Date).AddDays(-3);Id=10000,10001} -MaxEvents 30 | % { "$($_.TimeCreated.ToString('MM-dd HH:mm:ss')) network $(if($_.Id -eq 10000){'connected'}else{'DISCONNECTED'})" }
H 'sign-ins turned away, last 3 days'; Get-WinEvent -FilterHashtable @{LogName='Security';Id=4625;StartTime=(Get-Date).AddDays(-3)} -MaxEvents 400 | % { "$($_.Properties[5].Value) from $($_.Properties[19].Value)" } | Group-Object | Sort-Object Count -Descending | select -First 12 | % { "$($_.Count) x $($_.Name)" }
