$git = 'D:\Git\bin\git.exe'
$repo = 'E:\codex\HuaWeidasai'
Set-Location $repo

& $git add -A
$status = & $git status --short
$count = ($status | Measure-Object).Count
Write-Output "暂存 $count 个文件变更:"
Write-Output $status

& $git commit -m "switch to pure static site: remove FastAPI backend, add docs/ with pre-parsed data.json, JS recommendation logic, GitHub Pages ready"
Write-Output ""
Write-Output "====== 提交完成 ======"
Write-Output "分支: $(& $git branch --show-current)"
Write-Output "最新提交: $(& $git log --oneline -1)"
Write-Output "文件总数: $((& $git ls-files | Measure-Object).Count)"
Write-Output ""
Write-Output "docs/ 目录文件:"
& $git ls-files docs/