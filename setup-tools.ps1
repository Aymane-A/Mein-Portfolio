# Installe manim, librosa, Blender MCP (l VS Code) w react-three-rapier - Windows
$ErrorActionPreference = "Continue"
Write-Host "==> 1/4 manim + librosa"
python -m pip install --quiet manim librosa
Write-Host "   (manim kaykhssu ffmpeg: winget install Gyan.FFmpeg)"

Write-Host "==> 2/4 react-three-rapier"
if (Test-Path package.json) { npm install @react-three/rapier @react-three/fiber three }
else { Write-Host "   ma kayn-ch package.json: khdem mn dakhl project dyalk, aw: npm i @react-three/rapier" }

Write-Host "==> 3/4 Blender MCP"
if (-not (Get-Command uvx -ErrorAction SilentlyContinue)) { winget install --id=astral-sh.uv -e; $env:Path += ";$HOME\.local\bin" }
$uvx = (Get-Command uvx -ErrorAction SilentlyContinue).Source; if (-not $uvx) { $uvx = "uvx" }
$mcp = Join-Path $env:APPDATA "Code\User\mcp.json"
New-Item -ItemType Directory -Force -Path (Split-Path $mcp) | Out-Null
$raw = if (Test-Path $mcp) { Get-Content $mcp -Raw } else { "{}" }
$o = if ($raw.Trim()) { $raw | ConvertFrom-Json } else { [pscustomobject]@{} }
if (-not $o.servers) { $o | Add-Member -NotePropertyName servers -NotePropertyValue ([pscustomobject]@{}) -Force }
$o.servers | Add-Member -NotePropertyName blender -NotePropertyValue ([pscustomobject]@{ type="stdio"; command=$uvx; args=@("mcp-for-blender") }) -Force
$o | ConvertTo-Json -Depth 20 | Set-Content $mcp -Encoding UTF8
& $uvx mcp-for-blender install-addon

Write-Host "`n==> 4/4 Salina. Khass t3mel b yddik:"
Write-Host " 1. F Blender: Edit > Preferences > Add-ons: ft7 MCP for Blender w dir Connect"
Write-Host " 2. F VS Code: Ctrl+Shift+P > MCP: List Servers > blender > Start"
Write-Host " 3. 3awed fta7 VS Code"
