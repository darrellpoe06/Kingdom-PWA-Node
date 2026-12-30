# tower-access.ps1 -- who may sign in to this tower from away, set up once by a person at it.
# =============================================================================
# Run by keep-this-tower-on.cmd after Windows asks for permission. Darrell said yes to this on
# 2026-12-24 (DR-2338). It is never run by the recurring task, so what a person takes away stays
# taken away.
#
#   1. poetech-svc, an administrator that belongs to the work and to no person. The password is
#      typed here, at the tower, and is never shown, saved to a file or sent.
#   2. The house server's own key, for that sign-in, accepted only from the house server's
#      address. Its private half was made on the NAS and has never left it.
#   3. RustDesk, to see the screen from away. Its password is set in its own window.
#
#   -Remove undoes 1 and 2: the key is taken out and the account is switched off.
#
# ASCII only, Windows PowerShell 5.1, safe to run again.
# =============================================================================
[CmdletBinding()]
param([switch]$Remove, [string]$KeyFile = (Join-Path $env:ProgramData 'ssh\administrators_authorized_keys'))

$ErrorActionPreference = 'Stop'
$Account = 'poetech-svc'
$KeyMark = 'house-to-towers'
$HouseKey = 'from="100.70.190.47",no-agent-forwarding,no-X11-forwarding,no-port-forwarding ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIG4H2+qbJHAJx98VNnxC+p6dyosfpVKasULRYdpEx1BK house-to-towers'
$Report = New-Object System.Collections.Generic.List[string]

function Step {
  param([string]$What, [scriptblock]$Do)
  try { $said = & $Do; $script:Report.Add(('  OK   {0}: {1}' -f $What, $said)) }
  catch { $script:Report.Add(('  NOT DONE  {0}: {1}' -f $What, $_.Exception.Message)) }
}

function Set-HouseKey {
  param([bool]$Present)
  $lines = @()
  if (Test-Path $KeyFile) { $lines = @(Get-Content $KeyFile | Where-Object { $_ -and $_ -notlike "*$KeyMark*" }) }
  if ($Present) { $lines += $HouseKey }
  if ($lines.Count -eq 0) { if (Test-Path $KeyFile) { Remove-Item $KeyFile -Force }; return }
  $dir = Split-Path $KeyFile
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  Set-Content -Path $KeyFile -Value $lines -Encoding ASCII
}

function Read-NewPassword {
  while ($true) {
    $a = Read-Host -AsSecureString ('Choose a password for {0} on this tower (14 or more characters)' -f $Account)
    $b = Read-Host -AsSecureString 'Type it once more'
    $pa = (New-Object Management.Automation.PSCredential('x', $a)).GetNetworkCredential().Password
    $pb = (New-Object Management.Automation.PSCredential('x', $b)).GetNetworkCredential().Password
    if ($pa -cne $pb) { Write-Host 'Those two did not match. Once more.' ; continue }
    if ($pa.Length -lt 14) { Write-Host 'That is under 14 characters. Once more.' ; continue }
    return $a
  }
}

if ($Remove) {
  Step 'the house key' { Set-HouseKey $false; 'taken out' }
  Step $Account { Disable-LocalUser -Name $Account; 'switched off' }
  Write-Output $Report
  exit 0
}

Step $Account {
  $said = 'already here; its password was left alone'
  if (-not (Get-LocalUser -Name $Account -ErrorAction SilentlyContinue)) {
    New-LocalUser -Name $Account -Password (Read-NewPassword) -FullName 'PoeTech service account' -Description 'For setup and repairs. Not a person.' -PasswordNeverExpires | Out-Null
    $said = 'made. Put its password in the password manager now'
  }
  # By number, so it works whatever language Windows is in.
  $admins = Get-LocalGroup -SID 'S-1-5-32-544'
  if (-not (Get-LocalGroupMember -Group $admins | Where-Object { $_.Name -like "*\$Account" })) { Add-LocalGroupMember -Group $admins -Member $Account }
  Enable-LocalUser -Name $Account
  $said
}

Step 'sign-in from away (OpenSSH)' {
  if (-not (Get-Service sshd -ErrorAction SilentlyContinue)) { Add-WindowsCapability -Online -Name 'OpenSSH.Server~~~~0.0.1.0' | Out-Null }
  Set-Service sshd -StartupType Automatic
  & sc.exe failure sshd reset= 86400 actions= restart/60000/restart/60000/restart/60000 | Out-Null
  Start-Service sshd
  'on, and starts by itself'
}

Step 'the house key' {
  Set-HouseKey $true
  & icacls.exe $KeyFile /inheritance:r /grant '*S-1-5-32-544:F' /grant '*S-1-5-18:F' | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Windows did not lock the key file; the key will be refused' }
  'in, and good only from the house server'
}

Step 'RustDesk (see the screen from away)' {
  if (Test-Path (Join-Path $env:ProgramFiles 'RustDesk\rustdesk.exe')) { return 'already here' }
  & winget install --id RustDesk.RustDesk --exact --silent --accept-package-agreements --accept-source-agreements | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'the installer did not finish; get it from rustdesk.com' }
  'installed'
}

Write-Output $Report
