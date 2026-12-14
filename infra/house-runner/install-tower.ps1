# install-tower.ps1 -- GitHub Actions runners on the LEFT tower (DR-1822).
#
# The tower is a Windows machine whose Docker runs Linux containers. The lane's
# jobs are Linux jobs, so each runner is a Linux container, the same image the
# NAS uses (install.sh, DR-1805). Windows PowerShell 5.x; ASCII only.
#
#   install-tower.ps1 prove                  check this machine can host a runner; registers nothing
#   install-tower.ps1 up [count]             register and start [count] runners (default 2)
#   install-tower.ps1 start | stop | status  the runners already registered
#
# THE REGISTRATION TOKEN. Read from the REG_TOKEN environment variable, else
# asked for at a hidden prompt. It is never a command-line argument, never
# written to a file and never printed. It reaches the one container that
# registers a runner through that container's environment, and that container
# exits. The long-running runners never see it.
#
# WHERE A RUNNER LIVES. In a Docker volume, mounted inside its container at the
# volume's own path on the Docker host. A job starts sibling containers through
# the Docker socket and hands them paths from its own files; those paths are
# read by the Docker host, so they must be the same in both places. A Windows
# folder is not used: it is a different path on the Docker host, and a
# node_modules tree on it is slow and loses its links.
#
# BRAKES. Budget: [count] runners, each held to HOUSE_RUNNER_CPUS processors
# and HOUSE_RUNNER_MEMORY when those are set. Stop: `install-tower.ps1 stop`,
# or delete the CI_RUNS_ON repository variable to send every job back to
# GitHub's runners. `up` runs `prove` first and registers nothing when it fails.
#
# EXIT CODES. 0 done. 2 usage. 3 Docker not answering. 4 Docker is not running
# Linux containers. 5 a runner did not register. 6 the proof failed.
# 7 no registration token.
param(
  [Parameter(Position = 0)][string]$Command = $env:HOUSE_RUNNER_CMD,
  [Parameter(Position = 1)][string]$Count = $env:HOUSE_RUNNER_COUNT
)
$ErrorActionPreference = 'Continue'

$RepoUrl = 'https://github.com/darrellpoe06/Kingdom-PWA-Node'
$Image = $env:HOUSE_RUNNER_IMAGE
if (-not $Image) { $Image = 'ghcr.io/actions/actions-runner:latest' }
$Label = $env:HOUSE_RUNNER_LABEL
if (-not $Label) { $Label = 'house' }
$Name = 'tower-runner'
$Want = 2
if ($Count -match '^[0-9]{1,2}$' -and [int]$Count -ge 1) { $Want = [int]$Count }

# Write-Host, not Write-Output: a line written to the output stream inside a
# function becomes part of what the function returns, and a failed proof that
# returned (text, False) would read as true.
function Say($text) { Write-Host ('house-runner (tower): ' + $text) }

function Test-Docker {
  $os = (docker info --format '{{.OSType}}' 2>&1 | Out-String).Trim()
  if ($LASTEXITCODE -ne 0) { Say 'Docker is not answering. Start Docker Desktop and run this again.'; exit 3 }
  if ($os -ne 'linux') { Say ('Docker is running ' + $os + ' containers. Switch Docker Desktop to Linux containers.'); exit 4 }
}

function Get-RunnerDir($volume) {
  $root = (docker info --format '{{.DockerRootDir}}' 2>&1 | Out-String).Trim()
  if (-not $root) { $root = '/var/lib/docker' }
  return ($root + '/volumes/' + $volume + '/_data')
}

# Run one bash command in a runner's home. $flags are extra `docker run` flags.
function Invoke-In($volume, $flags, $bash) {
  $dir = Get-RunnerDir $volume
  $all = @('run') + $flags + @('--user', 'root', '-e', 'RUNNER_ALLOW_RUNASROOT=1',
    '-v', '/var/run/docker.sock:/var/run/docker.sock', '-v', ($volume + ':' + $dir), '-w', $dir,
    $Image, 'bash', '-c', $bash)
  & docker @all
}

function Get-RunnerNames {
  $out = docker ps -a --filter ('name=^' + $Name + '-[0-9]+$') --format '{{.Names}}' 2>&1 | Out-String
  return @($out -split "`r?`n" | Where-Object { $_ -match ('^' + $Name + '-[0-9]+$') } | Sort-Object)
}

# A job's sibling container must see the runner's files at the runner's path.
function Test-Host {
  $volume = $Name + '-probe'
  docker volume create $volume 2>&1 | Out-Null
  $bash = 'mkdir -p _work && echo marker-ok > _work/marker && docker run --rm -v $PWD/_work:/probe ' + $Image + ' cat /probe/marker'
  $seen = (Invoke-In $volume @('--rm') $bash 2>&1 | Out-String)
  docker volume rm $volume 2>&1 | Out-Null
  if ($seen -match 'marker-ok') { Say 'proof passed: a job container sees the runner files at the runner path.'; return $true }
  Say 'proof FAILED: a job container did not see the runner files. Nothing was registered.'
  Say ('what Docker said: ' + ($seen.Trim() -replace "`r?`n", ' | '))
  return $false
}

function Get-Caps {
  $caps = @()
  if ($env:HOUSE_RUNNER_CPUS -match '^[0-9]+(\.[0-9]+)?$') { $caps += @('--cpus', $env:HOUSE_RUNNER_CPUS) }
  if ($env:HOUSE_RUNNER_MEMORY -match '^[0-9]+[kmgKMG]$') { $caps += @('--memory', $env:HOUSE_RUNNER_MEMORY) }
  return $caps
}

switch ($Command) {
  'prove' {
    Test-Docker
    if (Test-Host) { exit 0 }
    exit 6
  }
  'up' {
    Test-Docker
    if (-not (Test-Host)) { exit 6 }
    $asked = $false
    $failed = 0
    try {
      foreach ($i in 1..$Want) {
        $volume = $Name + '-' + $i
        docker volume create $volume 2>&1 | Out-Null
        Invoke-In $volume @('--rm') 'test -f .runner' 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) {
          # Asked for only when a runner still needs registering, and only once.
          if (-not $env:REG_TOKEN) {
            # Over SSH with no terminal there is no prompt: that is "no token", not a crash.
            try {
              $secure = Read-Host -AsSecureString 'Paste the runner registration token (hidden)'
              $env:REG_TOKEN = (New-Object System.Net.NetworkCredential('', $secure)).Password
              $asked = $true
            }
            catch { $env:REG_TOKEN = '' }
          }
          if (-not $env:REG_TOKEN) { Say 'no registration token was given.'; $failed = 7; break }
          # $REG_TOKEN below is read by bash inside the container, from its environment.
          $register = 'cp -a /home/runner/. . && ./config.sh --unattended --replace --url ' + $RepoUrl +
            ' --token $REG_TOKEN --name ' + $volume + ' --labels ' + $Label + ' --work _work'
          Invoke-In $volume @('--rm', '-e', 'REG_TOKEN') $register 2>&1 | Out-Null
          if ($LASTEXITCODE -ne 0) { Say ($volume + ' did not register (the token may have expired; one lasts an hour).'); $failed = 5; break }
        }
        docker rm -f $volume 2>&1 | Out-Null
        $flags = @('-d', '--name', $volume, '--restart', 'unless-stopped') + (Get-Caps)
        Invoke-In $volume $flags './run.sh' 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) { Say ($volume + ' did not start.'); $failed = 5; break }
      }
    }
    finally {
      if ($asked) { Remove-Item Env:REG_TOKEN -ErrorAction SilentlyContinue }
    }
    Get-RunnerNames
    exit $failed
  }
  'start' { Test-Docker; foreach ($n in Get-RunnerNames) { docker start $n } ; exit 0 }
  'stop' { Test-Docker; foreach ($n in Get-RunnerNames) { docker stop $n } ; exit 0 }
  'status' {
    Test-Docker
    docker ps -a --filter ('name=^' + $Name + '-[0-9]+$') --format '{{.Names}}  {{.Status}}'
    exit 0
  }
  default {
    Say 'usage: install-tower.ps1 prove | up [count] | start | stop | status'
    exit 2
  }
}
