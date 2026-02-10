# Windows PowerShell 远程部署脚本
# 用于上传文件到服务器并触发部署

Write-Host "========================================" -ForegroundColor Green
Write-Host "Stock Market 远程部署脚本" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# 服务器信息
$SERVER_IP = "1.15.36.79"
$SERVER_USER = "root"
$LOCAL_PATH = "g:\Codes\stock-market"
$REMOTE_PATH = "/root/stock-market"

# 检查本地路径
if (-not (Test-Path $LOCAL_PATH)) {
    Write-Host "❌ 本地路径不存在: $LOCAL_PATH" -ForegroundColor Red
    exit 1
}

Write-Host "服务器信息:" -ForegroundColor Cyan
Write-Host "  IP: $SERVER_IP" -ForegroundColor White
Write-Host "  用户: $SERVER_USER" -ForegroundColor White
Write-Host "  本地路径: $LOCAL_PATH" -ForegroundColor White
Write-Host "  远程路径: $REMOTE_PATH" -ForegroundColor White
Write-Host ""

# 询问是否继续
$continue = Read-Host "是否继续部署? (y/n)"
if ($continue -ne "y" -and $continue -ne "Y") {
    Write-Host "部署已取消" -ForegroundColor Yellow
    exit 0
}

# 步骤 1: 上传项目文件
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "步骤 1/4: 上传项目文件" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "正在上传文件，这可能需要几分钟..." -ForegroundColor Yellow

# 创建临时压缩包
$tempZip = "$env:TEMP\stock-market-deploy.zip"
$excludeFiles = @("node_modules", ".git", "*.log", "data", ".DS_Store")

# 使用 PowerShell Compress-Archive
Compress-Archive -Path "$LOCAL_PATH\*" -DestinationPath $tempZip -Force

if (-not (Test-Path $tempZip)) {
    Write-Host "❌ 压缩失败" -ForegroundColor Red
    exit 1
}

Write-Host "✓ 文件已压缩" -ForegroundColor Green

# 上传压缩包
Write-Host "正在上传到服务器..." -ForegroundColor Yellow
scp $tempZip "${SERVER_USER}@${SERVER_IP}:/tmp/stock-market-deploy.zip"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 上传失败" -ForegroundColor Red
    Remove-Item $tempZip
    exit 1
}

Write-Host "✓ 文件上传成功" -ForegroundColor Green

# 清理本地临时文件
Remove-Item $tempZip

# 步骤 2: 在服务器上解压和准备
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "步骤 2/4: 在服务器上准备文件" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

ssh "${SERVER_USER}@${SERVER_IP}" @"
# 备份旧版本
if [ -d "$REMOTE_PATH-backup" ]; then
    rm -rf $REMOTE_PATH-backup
fi
if [ -d "$REMOTE_PATH" ]; then
    mv $REMOTE_PATH $REMOTE_PATH-backup
    echo "✓ 旧版本已备份"
fi

# 创建新目录
mkdir -p $REMOTE_PATH
echo "✓ 项目目录已创建"

# 解压文件
unzip -q /tmp/stock-market-deploy.zip -d $REMOTE_PATH
if [ $? -eq 0 ]; then
    echo "✓ 文件已解压"
else
    echo "❌ 解压失败"
    exit 1
fi

# 清理压缩包
rm /tmp/stock-market-deploy.zip
echo "✓ 临时文件已清理"

cd $REMOTE_PATH
ls -la
"@

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 准备文件失败" -ForegroundColor Red
    exit 1
}

# 步骤 3: 执行部署脚本
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "步骤 3/4: 执行部署脚本" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

ssh "${SERVER_USER}@${SERVER_IP}" @"
chmod +x $REMOTE_PATH/redeploy.sh
cd $REMOTE_PATH
./redeploy.sh
"@

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠ 部署脚本执行遇到问题，请检查日志" -ForegroundColor Yellow
}

# 步骤 4: 验证部署
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "步骤 4/4: 验证部署" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

Write-Host "等待服务启动..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

ssh "${SERVER_USER}@${SERVER_IP}" @"
echo "========================================"
echo "容器状态:"
echo "========================================"
docker ps --filter name=stock-trader-app --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo ""
echo "========================================"
echo "健康检查:"
echo "========================================"
curl -s http://localhost:3001/api/health || echo "❌ 后端 API 无响应"
curl -s -o /dev/null -w "前端状态: HTTP %{http_code}\n" http://localhost/
"@

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "部署完成!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "访问地址:" -ForegroundColor Cyan
Write-Host "  前端: http://$SERVER_IP" -ForegroundColor White
Write-Host "  后端健康检查: http://${SERVER_IP}/api/health" -ForegroundColor White
Write-Host ""
Write-Host "常用命令:" -ForegroundColor Cyan
Write-Host "  查看日志: ssh root@$SERVER_IP 'docker logs -f stock-trader-app'" -ForegroundColor White
Write-Host "  重启服务: ssh root@$SERVER_IP 'cd /root/stock-market && docker-compose restart'" -ForegroundColor White
Write-Host ""
