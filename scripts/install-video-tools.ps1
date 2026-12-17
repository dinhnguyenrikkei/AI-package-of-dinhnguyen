# Cài bộ công cụ dựng video cho agent (Claude Code, Antigravity) trên máy Windows.
# Chạy lại bao nhiêu lần cũng được: mỗi lần chép đè bản mới nhất từ submodule.
#
#   powershell -ExecutionPolicy Bypass -File D:\AI\scripts\install-video-tools.ps1
#
# Cần sẵn: git, Node 18+, Python 3.10+, FFmpeg 6.1+ (winget install --id Gyan.FFmpeg -e).
# Không cần khoá API nào. Xem hướng dẫn đầy đủ ở VIDEO_TOOLKIT.md.

$ErrorActionPreference = 'Stop'
$Root   = Split-Path -Parent $PSScriptRoot          # D:\AI
$Repos  = Join-Path $Root 'Repos'
$Skills = Join-Path $HOME '.claude\skills'
$Venv   = Join-Path $HOME '.venvs\earshot'

function Copy-Skill([string]$src, [string]$name) {
    $dst = Join-Path $Skills $name
    if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
    Copy-Item -Recurse $src $dst
    Write-Host "  skill: $name"
}

Write-Host '1/6 Lấy mã nguồn các submodule video'
git -C $Root submodule update --init Repos/hyperframes Repos/ffmpeg-skill Repos/motion-skills Repos/earshot Repos/lemo-opuscar Repos/html-video
New-Item -ItemType Directory -Force $Skills | Out-Null

Write-Host '2/6 ffmpeg-skill (sửa, cắt, phụ đề, loudness, kiểm tra file giao)'
node (Join-Path $Repos 'ffmpeg-skill\bin\install.js')
node (Join-Path $Repos 'ffmpeg-skill\bin\install.js') doctor

Write-Host '3/6 HyperFrames skills (video từ HTML)'
Get-ChildItem (Join-Path $Repos 'hyperframes\skills') -Directory | ForEach-Object { Copy-Skill $_.FullName $_.Name }

Write-Host '4/6 Motion Skills (nguyên tắc chuyển động, biểu đồ động, Remotion...)'
Get-ChildItem (Join-Path $Repos 'motion-skills\skills') -Directory | ForEach-Object { Copy-Skill $_.FullName $_.Name }

Write-Host '5/6 Earshot (hiệu ứng âm thanh tạo tại máy) trong venv riêng'
if (-not (Test-Path (Join-Path $Venv 'Scripts\python.exe'))) { python -m venv $Venv }
& (Join-Path $Venv 'Scripts\python.exe') -m pip install --quiet --upgrade pip
& (Join-Path $Venv 'Scripts\python.exe') -m pip install --quiet (Join-Path $Repos 'earshot')
Copy-Skill (Join-Path $Repos 'earshot\skills\earshot') 'earshot'
# Thêm thư mục Scripts của venv vào PATH người dùng để lệnh `earshot` chạy được ở mọi nơi.
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$venvScripts = Join-Path $Venv 'Scripts'
if ($userPath -notlike "*$venvScripts*") {
    [Environment]::SetEnvironmentVariable('Path', "$userPath;$venvScripts", 'User')
    Write-Host "  đã thêm $venvScripts vào PATH (mở terminal mới để dùng)"
}

Write-Host '6/6 Skill định tuyến video-toolkit (chọn công cụ nào cho việc nào)'
Copy-Skill (Join-Path $Root 'Skills\video-toolkit') 'video-toolkit'
$agy = Join-Path $HOME '.gemini\antigravity\skills'
if (Test-Path $agy) {
    $old = Join-Path $agy 'video-toolkit'
    if (Test-Path $old) { Remove-Item -Recurse -Force $old }
    Copy-Item -Recurse (Join-Path $Root 'Skills\video-toolkit') $old
    Write-Host '  đã chép video-toolkit cho Antigravity'
}

Write-Host ''
Write-Host 'Xong. Kiểm tra nhanh:'
& (Join-Path $venvScripts 'earshot.exe') doctor
