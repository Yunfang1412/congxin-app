$git = 'D:\Git\bin\git.exe'
$repo = 'E:\codex\HuaWeidasai'
Set-Location $repo

# 清理临时脚本
Remove-Item 'git-retry.ps1' -ErrorAction SilentlyContinue
& $git add -A 2>$null
& $git commit --amend -m "congxin: dialog AI agent for major discovery - 8 major cards + 8 roadmaps + FastAPI backend" 2>$null

# 打印仓库状态
Write-Output "====== 本地仓库状态 ======"
Write-Output "分支: $(& $git branch --show-current)"
Write-Output "最新提交: $(& $git log --oneline -1)"
Write-Output "文件数: $((& $git ls-files | Measure-Object).Count)"
Write-Output "远程: $(& $git remote get-url origin)"
Write-Output "SSL验证: $(& $git config http.sslVerify)"
Write-Output "user.name: $(& $git config user.name)"
Write-Output "user.email: $(& $git config user.email)"
Write-Output "=========================="