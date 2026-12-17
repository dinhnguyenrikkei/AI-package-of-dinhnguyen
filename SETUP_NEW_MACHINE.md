# Hướng dẫn cài đặt Workspace `AI` trên máy mới

## 1. Clone toàn bộ mã nguồn & các repo con
```powershell
git clone --recursive https://github.com/dinhnguyenrikkei/AI-package-of-dinhnguyen.git D:\AI
```
*(Nếu lỡ clone không kèm `--recursive`, chạy thêm: `git submodule update --init --recursive`)*

---

## 2. Yêu cầu phần mềm nền
- **Node.js 20–24** (`node -v`, npm >= 10)
- **Python 3.11+** + **FFmpeg 7+** (`ffmpeg -version` trên `PATH`)
- **Git for Windows** (kèm Git Bash cho `lemo-opuscar`)

---

## 3. Khôi phục các custom skills
Copy / giải nén từ repo về thư mục cấu hình Gemini của user:
```powershell
Copy-Item "D:\AI\Skills\tin-hoc-cartoon" "$env:USERPROFILE\.gemini\config\skills\tin-hoc-cartoon" -Recurse -Force
Copy-Item "D:\AI\Skills\lemo-opuscar" "$env:USERPROFILE\.gemini\config\skills\lemo-opuscar" -Recurse -Force
Expand-Archive "D:\AI\Skills\motionsites-web-builder.zip" "$env:USERPROFILE\.gemini\config\skills" -Force
Copy-Item "D:\AI\Skills\handoff-report" "$env:USERPROFILE\.gemini\config\skills\handoff-report" -Recurse -Force

# Graphify (bản đồ mã nguồn) cho Antigravity + Claude Code + Agent-Skills
uv tool install D:\AI\Repos\graphify
graphify antigravity install; graphify install; graphify install --platform agents

# CLI-Anything: cli-hub + skill cli-anything / cli-hub-meta-skill
uv tool install D:\AI\Repos\CLI-Anything\cli-hub
& D:\AI\Repos\CLI-Anything\codex-skill\scripts\install.ps1   # -> ~/.codex/skills/cli-anything
foreach ($r in "$env:USERPROFILE\.gemini\config\skills","$env:USERPROFILE\.claude\skills","$env:USERPROFILE\.agents\skills") {
  Copy-Item "$env:USERPROFILE\.codex\skills\cli-anything" "$r\cli-anything" -Recurse -Force
  Copy-Item D:\AI\Repos\CLI-Anything\cli-hub-meta-skill "$r\cli-hub-meta-skill" -Recurse -Force
}

# Claude điều khiển Antigravity (qua agy CLI)
Copy-Item D:\AI\Skills\antigravity-control "$env:USERPROFILE\.claude\skills\antigravity-control" -Recurse -Force
```
*(Claude Code cần quyền `Bash(agy:*)` trong `~/.claude/settings.json` → `permissions.allow`; chạy `agy login` một lần nếu chưa đăng nhập.)*

**CLI-Anything** (`Repos/CLI-Anything`, submodule): skill `cli-anything` (tạo CLI cho phần mềm/repo chưa có) và `cli-hub-meta-skill` (tìm CLI có sẵn), cùng lệnh `cli-hub`:
```powershell
$R = "D:\AI\Repos\CLI-Anything"
foreach ($d in "$env:USERPROFILE\.claude\skills", "$env:USERPROFILE\.codex\skills", "$env:USERPROFILE\.agents\skills") {
  New-Item -ItemType Directory -Force $d | Out-Null
  Copy-Item "$R\codex-skill" "$d\cli-anything" -Recurse -Force
  Copy-Item "$R\cli-hub-meta-skill" "$d\cli-hub-meta-skill" -Recurse -Force
}
uv tool install "$R\cli-hub"   # lệnh cli-hub: cli-hub list | cli-hub search <tên> | cli-hub install <tên>
```

**Instagram agent skill** (`Repos/instagram-agent-skill`, submodule): 13 skill `ig-*` và mẫu giọng `voice.md`:
```powershell
$R = "D:\AI\Repos\instagram-agent-skill"
Copy-Item "$R\skills\ig-*" "$env:USERPROFILE\.claude\skills\" -Recurse -Force
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\instagram" | Out-Null
if (-not (Test-Path "$env:USERPROFILE\.claude\instagram\voice.md")) { Copy-Item "$R\templates\voice.md" "$env:USERPROFILE\.claude\instagram\voice.md" }
# Chạy tool: python -X utf8 "$env:USERPROFILE\.claude\skills\ig-reel\hookscore.py" --hook "..."
```

---

## 4. Cài môi trường cho từng engine

### A. Giọng đọc clone VieNeu-TTS v3 + Whisper (`Make-AI-video`)
Giọng mẫu (`ref_tu-nhien.wav`, `ref_tvc.wav`, `ref_soi-noi.wav`, `ref_ke-chuyen.wav`) đã có sẵn tại `D:\AI\Make-AI-video\voices\giong-trung-am-ap\`.
```powershell
python -m venv D:\AI\Repos\html-video\vieneu\.venv
D:\AI\Repos\html-video\vieneu\.venv\Scripts\pip install vieneu
pip install faster-whisper
```
*(Lưu ý: dùng `pip install vieneu`, không dùng `uv sync`.)*

### B. Engine hoạt hình Lemo-Opuscar
Chạy bằng Git Bash:
```bash
cd /d/AI/Repos/lemo-opuscar
sh setup.sh deps
```

### C. Chạy pipeline video Tin học (`run_cartoon_batch.py`)
```powershell
python D:\AI\Make-AI-video\engine\run_cartoon_batch.py status
python D:\AI\Make-AI-video\engine\run_cartoon_batch.py build --lesson Lop_4/Bai_14_Kham_pha_moi_truong_lap_trinh_truc_quan
```
*(Xem thêm quy trình đầy đủ tại `Make-AI-video/PHUONG_AN_VAN_HANH.md` và `Make-AI-video/voices/README.md`.)*

### C2. Bộ công cụ dựng video (HyperFrames, ffmpeg-skill, Earshot, Motion Skills)
```powershell
powershell -ExecutionPolicy Bypass -File D:\AI\scripts\install-video-tools.ps1
```
*(Chi tiết, cách dùng và kết quả kiểm tra: [`VIDEO_TOOLKIT.md`](VIDEO_TOOLKIT.md).)*

### D. FreeLLMAPI (`Repos/freellmapi`)
```powershell
cd D:\AI\Repos\freellmapi
npm install
npm run build
$key = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
"ENCRYPTION_KEY=$key`nPORT=3001`n" | Set-Content -Encoding Ascii .env
node server/dist/index.js
```

---

## 5. Dữ liệu ngoài GitHub (cần copy thủ công qua Drive/USB nếu muốn giữ)
- `D:\AI\Make-AI-video\Tin_hoc\` *(kho 89 bài học, `lesson.json`, 178 video đã render — đang bị `.gitignore` loại trừ).*
- `D:\AI\Repos\freellmapi\.env` và `D:\AI\Repos\freellmapi\server\data\freeapi.db` *(nếu muốn mang nguyên bộ API key đã lưu sang máy mới).*
- `D:\Video_AI\` *(các dự án video kênh Nguyên học AI: dự án mẫu `nhai-01-notebooklm`, video #1–#8, brand. Không nằm trong repo này).*
- 4 thư mục tải rời trong `Repos/`: `ecc`, `impeccable`, `open-notebook`, `supermemory`.
