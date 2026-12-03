# Links this cloned ux-dispatch repo into Antigravity's global plugins directory
# using a Windows Directory Junction (requires no Administrator privileges).

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$PluginsDir = Join-Path $HOME ".gemini\config\plugins"
$LinkPath = Join-Path $PluginsDir "ux-dispatch"

New-Item -ItemType Directory -Force -Path $PluginsDir | Out-Null

if (Test-Path $LinkPath) {
    $existing = Get-Item $LinkPath -Force
    if ($existing.LinkType -eq "Junction" -and $existing.Target -contains $RepoRoot) {
        Write-Host "ux-dispatch is already linked: $LinkPath -> $RepoRoot" -ForegroundColor Green
        exit 0
    }
    throw "Path already exists at $LinkPath. Remove or back it up before linking."
}

New-Item -ItemType Junction -Path $LinkPath -Target $RepoRoot | Out-Null
Write-Host "Linked Antigravity plugin: $LinkPath -> $RepoRoot" -ForegroundColor Green
