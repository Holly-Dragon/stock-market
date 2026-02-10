# 构建阶段 - 前端
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# 只复制 package.json 以利用缓存
COPY package*.json ./
RUN npm ci

# 复制源代码并构建
COPY . .
RUN npm run build

# 最终镜像 - 使用 node + nginx
FROM node:20-alpine

# 安装 nginx 和 sqlite3 编译所需的工具
RUN apk add --no-cache nginx python3 make g++ sqlite

WORKDIR /app

# 复制 package.json 并安装生产依赖（包括 sqlite3）
COPY package*.json ./
RUN npm ci --production

# 安装 tsx
RUN npm install -g tsx

# 复制后端文件
COPY server ./server

# 复制前端构建产物
COPY --from=frontend-builder /app/dist ./dist

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/nginx.conf

# 创建必要的目录
RUN mkdir -p /run/nginx /var/lib/nginx/tmp/client_body /var/lib/nginx/tmp/proxy /var/lib/nginx/tmp/fastcgi /var/lib/nginx/tmp/uwsgi /var/lib/nginx/tmp/scgi /app/data

# 设置正确的权限（nginx 需要 root 来监听 80 端口）
RUN chown -R node:node /app /var/lib/nginx /run/nginx /app/data

# 创建启动脚本
RUN echo '#!/bin/sh\n\
tsx server/index.ts &\n\
SERVER_PID=$!\n\
nginx -g "daemon off;" &\n\
NGINX_PID=$!\n\
\
# 等待两个进程\n\
wait $SERVER_PID\n\
wait $NGINX_PID' > /app/start.sh && chmod +x /app/start.sh

EXPOSE 3001 80

CMD ["/app/start.sh"]
