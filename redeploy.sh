#!/bin/bash
# 服务器重新部署脚本
# 在服务器上执行此脚本

echo "=========================================="
echo "开始重新部署 stock-trader"
echo "=========================================="
date

# 1. 停止并删除旧容器
echo ""
echo "步骤 1: 停止并删除旧容器..."
docker stop stock-trader-app 2>/dev/null || true
docker rm stock-trader-app 2>/dev/null || true
echo "✓ 旧容器已清理"

# 2. 清理旧镜像（可选）
echo ""
echo "步骤 2: 清理旧镜像..."
docker rmi stock-trader 2>/dev/null || echo "没有旧镜像需要清理"
echo "✓ 镜像清理完成"

# 3. 进入项目目录
echo ""
echo "步骤 3: 进入项目目录..."
cd /root/stock-market || { echo "❌ 项目目录不存在"; exit 1; }
echo "✓ 已进入项目目录: $(pwd)"

# 4. 创建数据目录
echo ""
echo "步骤 4: 创建数据目录..."
mkdir -p data
echo "✓ 数据目录已创建"

# 5. 停止 docker-compose（如果运行）
echo ""
echo "步骤 5: 停止现有的 docker-compose 服务..."
docker-compose down 2>/dev/null || echo "没有运行中的服务"
echo "✓ Docker Compose 已停止"

# 6. 构建并启动服务
echo ""
echo "步骤 6: 构建并启动服务..."
echo "这可能需要几分钟，请耐心等待..."
docker-compose up -d --build

if [ $? -eq 0 ]; then
    echo "✓ 服务启动成功"
else
    echo "❌ 服务启动失败"
    echo "请查看日志: docker logs stock-trader-app"
    exit 1
fi

# 7. 等待服务启动
echo ""
echo "步骤 7: 等待服务启动..."
sleep 10

# 8. 检查容器状态
echo ""
echo "步骤 8: 检查容器状态..."
docker ps --filter name=stock-trader-app --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# 9. 显示日志
echo ""
echo "步骤 9: 显示最近的服务日志..."
echo "=========================================="
docker logs --tail 30 stock-trader-app
echo "=========================================="

# 10. 验证服务
echo ""
echo "步骤 10: 验证服务健康状态..."
sleep 5

# 检查后端 API
echo "检查后端 API..."
HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/api/health || echo "000")

if [ "$HEALTH" = "200" ]; then
    echo "✓ 后端 API 正常 (HTTP 200)"
else
    echo "⚠ 后端 API 响应异常 (HTTP $HEALTH)"
fi

# 检查前端
echo "检查前端服务..."
FRONTEND=$(curl -s -o /dev/null -w "%{http_code}" http://localhost/ || echo "000")

if [ "$FRONTEND" = "200" ]; then
    echo "✓ 前端服务正常 (HTTP 200)"
else
    echo "⚠ 前端服务响应异常 (HTTP $FRONTEND)"
fi

echo ""
echo "=========================================="
echo "部署完成！"
echo "=========================================="
echo ""
echo "访问地址:"
echo "  前端: http://1.15.36.79"
echo "  后端: http://1.15.36.79/api/health"
echo ""
echo "常用命令:"
echo "  查看日志: docker logs -f stock-trader-app"
echo "  重启服务: docker-compose restart"
echo "  停止服务: docker-compose down"
echo ""
date
