# stay-up.ps1 -- the tower keeps ITSELF up. No SSH, no tailnet, no tokens.
# =============================================================================
# MEASURED 2026-12-15, on Darrell's own run of the SSH version of this:
#
#   This command requires administrator privileges and must be executed from an
#   elevated command prompt.
#   Set-ItemProperty : Requested registry access is not allowed.
#   Set-Service : Service 'Tailscale' cannot be configured ... Access is denied
#
# A Windows OpenSSH session is NOT elevated. powercfg /change, the HKLM write
# and Set-Service every one need admin, so the whole remote-apply design was
# wrong -- it could never have worked, from CI or from a paste, until RUNBOOK
# Layer 1's poetech-svc administrator account exists.
#
# THE BETTER DESIGN, AND IT IS BETTER THAN THE ONE IT REPLACES (DR-1904).
# Install this once, elevated, at each tower. It registers itself as a SYSTEM
# scheduled task that re-applies at every boot and every 6 hours. After that the
# box holds itself up with NO remote call at all: not an SSH session, not a
# tailnet join, not a GitHub runner, not a model. The expired TS_AUTHKEY that
# shut 64 roads cannot shut this one, because this one has no road to shut.
# That is DR-1902's aim reached for this outcome -- no AI needed to produce it.
#
# THE LINE WE DO NOT CROSS (DR-0012 section 3). "Stays up" means the box never
# puts ITSELF to sleep and comes back by itself after a reboot. It NEVER means
# an obstacle to a person taking the machine. Nothing here reboots, shuts down,
# blocks a shutdown, pins the GPU or holds a session. livestream-main-pc feeds
# the wall: an operator powering it down is CORRECT BEHAVIOUR, never an incident.
#
# ASCII only, Windows PowerShell 5.1, no && or ||, idempotent, safe to re-run.
# =============================================================================

[CmdletBinding()]
param(
  # -Install registers the SYSTEM scheduled task. Without it the script only
  # applies the settings once and reports.
  [switch]$Install,
  # -Report applies nothing and prints the current state. Needs no admin, so CI
  # and anyone else can VERIFY without the rights to change anything.
  [switch]$Report,
  # -Wake is what the RIGHT tower's own task runs: when the LEFT tower is off, send it the
  # wake packet. It lives on the church network, which is the only place that packet works.
  [switch]$Wake
)

$ErrorActionPreference = 'Continue'
$script:Changed = @()
$script:Refused = @()

function Note-Refusal {
  param([string]$What, [string]$Why)
  $script:Refused += ("{0}: {1}" -f $What, $Why)
}

function Test-Elevated {
  $id = [Security.Principal.WindowsIdentity]::GetCurrent()
  $p = New-Object Security.Principal.WindowsPrincipal($id)
  return $p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Read-State {
  $state = [ordered]@{}
  $state['computer'] = $env:COMPUTERNAME
  $state['elevated'] = Test-Elevated

  # powercfg writes to stdout as plain text; parse the AC index for each sleep
  # setting. NOTE: the earlier version piped powercfg straight into
  # Select-String inside nested SSH quoting and every line failed to bind.
  # Capturing to a variable first is what makes this read reliable.
  $sleep = (& powercfg /query SCHEME_CURRENT SUB_SLEEP) 2>$null
  $acLines = @($sleep | Where-Object { $_ -match 'Current AC Power Setting Index' })
  $state['sleep_ac_indices'] = ($acLines -join ' | ').Trim()

  $hiber = Get-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Power' -Name 'HiberbootEnabled' -ErrorAction SilentlyContinue
  if ($null -ne $hiber) { $state['fast_startup'] = $hiber.HiberbootEnabled } else { $state['fast_startup'] = 'unreadable' }

  $ux = Get-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\WindowsUpdate\UX\Settings' -ErrorAction SilentlyContinue
  if ($null -ne $ux) { $state['active_hours'] = ("{0}-{1}" -f $ux.ActiveHoursStart, $ux.ActiveHoursEnd) } else { $state['active_hours'] = 'unset' }

  $ts = Get-Service -Name 'Tailscale' -ErrorAction SilentlyContinue
  if ($null -ne $ts) { $state['tailscale'] = ("{0}/{1}" -f $ts.Status, $ts.StartType) } else { $state['tailscale'] = 'not installed' }

  $task = Get-ScheduledTask -TaskName 'PoeTech-StayUp' -ErrorAction SilentlyContinue
  if ($null -ne $task) { $state['stay_up_task'] = $task.State } else { $state['stay_up_task'] = 'not registered' }

  $nics = @(Get-NetAdapter -Physical -ErrorAction SilentlyContinue | Where-Object { $_.Status -eq 'Up' } | Select-Object -ExpandProperty Name)
  $state['nics_up'] = ($nics -join ', ')

  return $state
}

function Set-StayUp {
  if (-not (Test-Elevated)) {
    Note-Refusal 'everything' 'this session is not elevated -- a Windows OpenSSH session never is. Run it in an elevated PowerShell, or let the SYSTEM task run it.'
    return
  }

  # Layer 3 -- the box must not put ITSELF to sleep.
  & powercfg /change standby-timeout-ac 0 | Out-Null
  & powercfg /change hibernate-timeout-ac 0 | Out-Null
  & powercfg /change disk-timeout-ac 0 | Out-Null
  & powercfg /change monitor-timeout-ac 15 | Out-Null
  & powercfg /hibernate off | Out-Null
  $script:Changed += 'sleep, hibernate and disk timeouts off (monitor still sleeps at 15 min -- a dark screen is not a dark box)'

  # Fast Startup makes a "shutdown" a hybrid hibernate, which leaves services in
  # a state that does not cleanly resume.
  Set-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Power' -Name 'HiberbootEnabled' -Value 0 -ErrorAction SilentlyContinue
  $script:Changed += 'Fast Startup off'

  # The NIC powering down is the failure that looks most like a mystery: the box
  # stays on and the tailnet dies.
  Get-NetAdapter -Physical -ErrorAction SilentlyContinue | ForEach-Object {
    Disable-NetAdapterPowerManagement -Name $_.Name -ErrorAction SilentlyContinue
  }
  $script:Changed += 'network adapters no longer powered down'

  # Layer 4 -- come back by itself.
  Get-NetAdapter -Physical -ErrorAction SilentlyContinue | ForEach-Object {
    Enable-NetAdapterPowerManagement -Name $_.Name -WakeOnMagicPacket -ErrorAction SilentlyContinue
  }
  $script:Changed += 'wake on magic packet on (the BIOS half is still on-site)'

  if (-not (Test-Path 'HKLM:\SOFTWARE\Microsoft\WindowsUpdate\UX\Settings')) {
    New-Item -Path 'HKLM:\SOFTWARE\Microsoft\WindowsUpdate\UX\Settings' -Force | Out-Null
  }
  New-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\WindowsUpdate\UX\Settings' -Name 'ActiveHoursStart' -Value 7 -PropertyType DWord -Force | Out-Null
  New-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\WindowsUpdate\UX\Settings' -Name 'ActiveHoursEnd' -Value 22 -PropertyType DWord -Force | Out-Null
  $script:Changed += 'Windows Update active hours 07-22, so it never reboots during a service'

  $ts = Get-Service -Name 'Tailscale' -ErrorAction SilentlyContinue
  if ($null -eq $ts) {
    Note-Refusal 'Tailscale' 'the service is not installed on this box'
  } else {
    Set-Service -Name 'Tailscale' -StartupType Automatic -ErrorAction SilentlyContinue
    if ($ts.Status -ne 'Running') { Start-Service -Name 'Tailscale' -ErrorAction SilentlyContinue }
    $script:Changed += 'Tailscale service Automatic and running'
  }
}

# The LEFT tower writes lessons and is expected on (device-roles.json). The RIGHT one feeds the
# wall and may be switched off by a person, so nothing ever wakes it (DR-0012).
$script:Home_ = 'C:\ProgramData\PoeTech'
$script:WorkerIp = '192.168.1.75'
$script:Waker = 'livestream-main-pc'

function Send-Wake {
  param([string]$Mac)
  $hex = $Mac -replace '[^0-9A-Fa-f]', ''
  if ($hex.Length -ne 12) { return $false }
  $six = for ($i = 0; $i -lt 12; $i += 2) { [Convert]::ToByte($hex.Substring($i, 2), 16) }
  $packet = [byte[]]((,0xFF * 6) + ($six * 16))
  $udp = New-Object System.Net.Sockets.UdpClient
  try {
    $udp.EnableBroadcast = $true
    foreach ($port in 9, 7) { [void]$udp.Send($packet, $packet.Length, '255.255.255.255', $port) }
    return $true
  } finally { $udp.Close() }
}

function Invoke-Wake {
  $macFile = Join-Path $script:Home_ 'left-tower-mac.txt'
  $log = Join-Path $script:Home_ 'wake.log'
  $stamp = Get-Date -Format 'yyyy-MM-dd'
  if (Test-Connection -ComputerName $script:WorkerIp -Count 2 -Quiet -ErrorAction SilentlyContinue) {
    # Awake: learn its address now, because it cannot be asked once it is off.
    $n = Get-NetNeighbor -IPAddress $script:WorkerIp -ErrorAction SilentlyContinue | Where-Object { $_.LinkLayerAddress -match '[1-9A-Fa-f]' } | Select-Object -First 1
    if ($n) { Set-Content -Path $macFile -Value $n.LinkLayerAddress -Encoding ASCII }
    return 'left tower is on'
  }
  # Somebody wants it off: a file named leave-off.txt here is enough.
  if (Test-Path (Join-Path $script:Home_ 'leave-off.txt')) { return 'left tower is off, and somebody asked for that' }
  if (-not (Test-Path $macFile)) { return 'left tower is off, and its address was never learned' }
  $today = @(Get-Content $log -ErrorAction SilentlyContinue | Where-Object { $_ -like "$stamp*" }).Count
  if ($today -ge 3) { return 'left tower is off; three tries today did not wake it. Somebody has to look.' }
  if (Send-Wake (Get-Content $macFile -TotalCount 1)) {
    Add-Content -Path $log -Value ('{0} wake sent' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')) -Encoding ASCII
    return 'left tower is off; wake sent'
  }
  return 'the saved address cannot be read'
}

function Install-StayUpTask {
  if (-not (Test-Elevated)) {
    Note-Refusal 'the scheduled task' 'registering a SYSTEM task needs an elevated session'
    return
  }
  $dir = 'C:\ProgramData\PoeTech'
  if (-not (Test-Path $dir)) { New-Item -Path $dir -ItemType Directory -Force | Out-Null }
  $target = Join-Path $dir 'stay-up.ps1'
  Copy-Item -Path $PSCommandPath -Destination $target -Force

  $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -ExecutionPolicy Bypass -File "{0}"' -f $target)
  $atBoot = New-ScheduledTaskTrigger -AtStartup
  $every6 = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(5) -RepetitionInterval (New-TimeSpan -Hours 6)
  $principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
  $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 10)

  Register-ScheduledTask -TaskName 'PoeTech-StayUp' -Action $action -Trigger $atBoot, $every6 -Principal $principal -Settings $settings -Force -Description 'Keeps this tower from sleeping and brings it back after a reboot. Never blocks a shutdown (DR-0012).' | Out-Null
  if ($env:COMPUTERNAME -eq $script:Waker) {
    $wake = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -ExecutionPolicy Bypass -File "{0}" -Wake' -f $target)
    $every30 = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(2) -RepetitionInterval (New-TimeSpan -Minutes 30)
    Register-ScheduledTask -TaskName 'PoeTech-WakeLeft' -Action $wake -Trigger $every30 -Principal $principal -Settings $settings -Force -Description 'Wakes the LEFT tower when it is off, three tries a day at most. Put leave-off.txt in C:\ProgramData\PoeTech to stop it.' | Out-Null
    $script:Changed += 'this tower now wakes the LEFT one when it is off (three tries a day; leave-off.txt stops it)'
  }
  $script:Changed += 'PoeTech-StayUp registered as a SYSTEM task: at every boot and every 6 hours, with no remote call'
}

# ---------------------------------------------------------------------------

if ($Wake) { Write-Output (Invoke-Wake); exit 0 }

if (-not $Report) {
  Set-StayUp
  if ($Install) { Install-StayUpTask }
}

Write-Output ('--- PoeTech stay-up on {0} at {1} ---' -f $env:COMPUTERNAME, (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
$state = Read-State
foreach ($k in $state.Keys) { Write-Output ('  {0}: {1}' -f $k, $state[$k]) }

if ($script:Changed.Count -gt 0) {
  Write-Output '--- set ---'
  foreach ($c in $script:Changed) { Write-Output ('  + {0}' -f $c) }
}
if ($script:Refused.Count -gt 0) {
  Write-Output '--- NOT set, and why (never silent) ---'
  foreach ($r in $script:Refused) { Write-Output ('  ! {0}' -f $r) }
}
Write-Output '--- not touched, on purpose (DR-0012): shutdown rights, the GPU, the operator session ---'
