# 고친 내용을 빌드·검사하고 GitHub에 올려 사이트에 반영합니다.
# 사용: powershell -ExecutionPolicy Bypass -File tools/publish.ps1   (또는 폴더의 '사이트에 올리기.bat' 을 두 번 클릭)
# 버전 번호는 자동으로 하나 올라가요(version.json). 이번에 바뀐 것은 version.json 의 "next" 에 적어 두면 앱의 버전 기록에 나와요.
param([string]$Message = "")
$ErrorActionPreference = 'Stop'
$env:Path += ";C:\Program Files\Git\cmd;C:\Program Files\GitHub CLI;C:\Program Files\nodejs"
Set-Location (Split-Path $PSScriptRoot -Parent)
node build.js
$last = node tools/validate.js opening-drill.html | Select-Object -Last 1
if ($last -notmatch 'problems: 0$') { throw "수순 검사 실패: $last" }
# 엔진 없이 도는 빠른 테스트(규칙 엔진, 복기 등급·정확도). 하나라도 실패하면 올리지 않아요
node tools/test.js
if ($LASTEXITCODE -ne 0) { throw "빠른 테스트 실패: 위에 나온 실패 항목을 확인하세요" }
node build.js --release
$ver = (Get-Content version.json -Raw -Encoding UTF8 | ConvertFrom-Json).n
if (-not $Message) { $Message = "버전 $ver" }
# git 은 진행 상황을 오류 출력으로 내보내서, 여기서부터는 종료 코드로만 실패를 판단해요
$ErrorActionPreference = 'Continue'
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { git commit -q -m $Message }
# 큰 파일(전체 엔진 약 95MB)도 한 번에 올라가게 보내는 버퍼를 넉넉히 줘요
git -c http.postBuffer=524288000 push -q origin main
if ($LASTEXITCODE -ne 0) { Write-Output "main 에 올리지 못했어요. 인터넷 연결이나 GitHub 로그인을 확인하세요."; exit 1 }
git -c http.postBuffer=524288000 subtree push --prefix deploy origin gh-pages
if ($LASTEXITCODE -ne 0) { Write-Output "사이트(gh-pages)에 올리지 못했어요. 인터넷 연결이나 GitHub 로그인을 확인하세요."; exit 1 }
Write-Output ""
Write-Output "버전 $ver 올리기 끝. 1~2분 뒤 https://dbalsrlwkd-lang.github.io/chess-opening-drill/ 에 반영돼요."
