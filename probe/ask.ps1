$ErrorActionPreference='SilentlyContinue'; $ProgressPreference='SilentlyContinue'
function H($t){ "`n== $t" }
H 'who'; $me=[Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
"admin=" + $me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator) + " host=$env:COMPUTERNAME now=" + (Get-Date -Format s) + " up since " + (Get-CimInstance Win32_OperatingSystem).LastBootUpTime.ToString('s')
$c=Get-CimInstance Win32_ComputerSystem; "ram GB=" + [int]($c.TotalPhysicalMemory/1GB) + " cpu=" + (Get-CimInstance Win32_Processor).Name
Get-PSDrive -PSProvider FileSystem | % { "drive $($_.Name) free=$([int]($_.Free/1GB)) used=$([int]($_.Used/1GB))" }
& nvidia-smi --query-gpu=name,driver_version,memory.used,memory.total,utilization.gpu --format=csv,noheader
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
foreach($t in @($gw,'192.168.0.1','192.168.1.1','192.168.1.73','192.168.0.44','192.168.0.245','192.168.1.200','1.1.1.1','8.8.8.8') | Select-Object -Unique){ $r=Test-Connection $t -Count 15 -Delay 1 ; $m=$r | Measure-Object ResponseTime -Average -Maximum; "$t answered $($m.Count) of 15, average $([math]::Round($m.Average,1)) ms, slowest $($m.Maximum) ms" }
foreach($i in 1..3){ $t0=Get-Date; $n=(Resolve-DnsName example.com -Type A -DnsOnly | select -First 1).IPAddress; "name lookup $i = $n in $([int]((Get-Date)-$t0).TotalMilliseconds) ms" }
H 'neighbours'; $n=Get-NetNeighbor -AddressFamily IPv4 | ? { $_.State -notin 'Unreachable','Permanent' -and $_.LinkLayerAddress -notmatch '^(00-00-00-00-00-00|FF)' -and $_.IPAddress -notlike '22*' }
$n | % { "$($_.IPAddress) $($_.LinkLayerAddress) $($_.State)" }
H 'one card answering for several addresses'; $n | Group-Object LinkLayerAddress | ? Count -gt 1 | % { "$($_.Name): " + ($_.Group.IPAddress -join ', ') }
H 'what Windows wrote down, last 3 days'
foreach($q in @(@{LogName='System';ProviderName='Tcpip'},@{LogName='System';ProviderName='Microsoft-Windows-DHCP-Client'},@{LogName='System';ProviderName='Microsoft-Windows-Dhcp-Client'},@{LogName='System';ProviderName='Microsoft-Windows-DNS-Client'},@{LogName='System';ProviderName='Microsoft-Windows-NDIS'},@{LogName='System';ProviderName='e1dexpress'},@{LogName='System';ProviderName='rt640x64'},@{LogName='System';ProviderName='e2fexpress'},@{LogName='System';ProviderName='Netwtw14'})){ $q.StartTime=(Get-Date).AddDays(-3); Get-WinEvent -FilterHashtable $q -MaxEvents 12 | % { "$($_.TimeCreated.ToString('MM-dd HH:mm:ss')) $($_.ProviderName) $($_.Id) " + (($_.Message -replace '\s+',' ')[0..200] -join '') } }
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-NetworkProfile/Operational';StartTime=(Get-Date).AddDays(-3);Id=10000,10001} -MaxEvents 30 | % { "$($_.TimeCreated.ToString('MM-dd HH:mm:ss')) network $(if($_.Id -eq 10000){'connected'}else{'DISCONNECTED'})" }
H 'sign-ins turned away, last 3 days'; Get-WinEvent -FilterHashtable @{LogName='Security';Id=4625;StartTime=(Get-Date).AddDays(-3)} -MaxEvents 400 | % { "$($_.Properties[5].Value) from $($_.Properties[19].Value)" } | Group-Object | Sort-Object Count -Descending | select -First 12 | % { "$($_.Count) x $($_.Name)" }
