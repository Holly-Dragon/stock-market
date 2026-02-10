# 手动部署步骤

由于 TAT 命令系统当前无法正常工作，请通过 SSH 手动完成部署。

## 1. SSH 连接到服务器

```bash
ssh root@1.15.36.79
```

## 2. 备份旧版本（可选）

```bash
cd /root
if [ -d "stock-market-backup" ]; then rm -rf stock-market-backup; fi
if [ -d "stock-market" ]; then mv stock-market stock-market-backup; fi
```

## 3. 清理旧容器

```bash
docker stop stock-trader-app 2>/dev/null || true
docker rm stock-trader-app 2>/dev/null || true
```

## 4. 上传项目文件

在本地 Windows PowerShell 中执行：

```powershell
# 将项目文件上传到服务器
scp -r g:\Codes\stock-market\* root@1.15.36.79:/root/stock-market/
```

或者使用 WinSCP 等工具上传。

## 5. 在服务器上构建并启动

在 SSH 会话中执行：

```bash
cd /root/stock-market

# 创建数据目录
mkdir -p data

# 使用 docker-compose 启动（推荐）
docker-compose up -d --build

# 或者使用 docker 命令
# docker build -t stock-trader .
# docker run -d --name stock-trader-app -p 80:80 -p 3001:3001 -v /root/stock-market/data:/app/data --restart unless-stopped stock-trader
```

## 6. 查看启动日志

```bash
# 查看容器日志
docker logs -f stock-trader-app

# 查看容器状态
docker ps
docker ps -a
```

## 7. 验证部署

```bash
# 检查后端健康状态
curl http://localhost:3001/api/health

# 检查前端访问
curl http://localhost/

# 或在浏览器中访问
# http://1.15.36.79
```

## 8. 故障排查

如果容器无法启动，查看详细日志：

```bash
# 查看最近的日志
docker logs --tail 100 stock-trader-app

# 实时查看日志
docker logs -f stock-trader-app

# 进入容器内部调试
docker exec -it stock-trader-app sh

# 在容器内检查进程
ps aux
netstat -tlnp

# 检查 nginx 配置
nginx -t

# 检查数据目录
ls -la /app/data
```

## 9. 重启服务

```bash
# 重启容器
docker restart stock-trader-app

# 完全重建（修改代码后）
docker-compose down
docker-compose up -d --build
```

## 部署成功后的验证清单

- [ ] 容器状态为 `running`
- [ ] 前端可以访问：http://1.15.36.79
- [ ] 后端健康检查通过：http://1.15.36.79/api/health
- [ ] 可以看到股票行情
- [ ] 买卖功能正常
- [ ] 交易记录可以保存和显示
- [ ] WebSocket 连接正常（可以实时同步交易）
