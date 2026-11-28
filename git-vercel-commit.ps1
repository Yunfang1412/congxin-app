$git = 'D:\Git\bin\git.exe'
$repo = 'E:\codex\HuaWeidasai'
Set-Location $repo

# 添加所有新文件
& $git add -A
$status = & $git status --short
$count = ($status | Measure-Object).Count
Write-Output "暂存 $count 个文件变更:"
Write-Output $status

# 提交
& $git commit -m "add Vercel deployment support: api/index.py, vercel.json, public/ static files, SQLite /tmp path"
Write-Output ""
Write-Output "====== 提交完成 ======"
Write-Output "分支: $(& $git branch --show-current)"
Write-Output "最新提交: $(& $git log --oneline -1)"
Write-Output "文件总数: $((& $git ls-files | Measure-Object).Count)"