<#
.SYNOPSIS
  Thu thap su that de viet / kiem tra do tuoi cua ban ban giao.
.PARAMETER BaseCommit
  Commit ghi trong HANDOFF.md. Neu bo trong chi in trang thai hien tai.
.PARAMETER Repo
  Thu muc git can kiem tra (mac dinh: thu muc hien tai).
#>
param(
  [string]$BaseCommit = '',
  [string]$Repo = (Get-Location).Path
)

Set-Location $Repo
git rev-parse --is-inside-work-tree *> $null
if ($LASTEXITCODE -ne 0) { Write-Output "Khong phai git repo: $Repo"; exit 1 }

$head = (git rev-parse --short HEAD).Trim()
Write-Output "HEAD hien tai : $head ($(git branch --show-current))"

Write-Output "`n== Thay doi chua commit =="
$dirty = git status --short
if ($dirty) { $dirty } else { Write-Output "(sach)" }

if ($BaseCommit) {
  git cat-file -e "$BaseCommit^{commit}" 2>$null
  if ($LASTEXITCODE -ne 0) { Write-Output "`nBase commit $BaseCommit khong ton tai trong repo nay -> coi toan bo ban ban giao la [INFERRED]."; exit 2 }
  Write-Output "`n== Da doi ke tu $BaseCommit =="
  $stat = git diff --stat "$BaseCommit..HEAD"
  if ($stat) { $stat } else { Write-Output "(khong co commit moi sau Base commit)" }
  Write-Output "`n== File doi (de doi chieu voi muc Diem nong) =="
  git diff --name-only "$BaseCommit..HEAD"
  Write-Output "`nQuy tac: file Diem nong nao nam o tren -> ha cac muc lien quan xuong [INFERRED] cho toi khi doc lai."
}
