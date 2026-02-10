# 模拟股票交易平台 - 云端同步版

## 功能特性

### 前端功能
- ✅ 实时股票行情（10只模拟股票）
- ✅ 买入/卖出交易功能
- ✅ 投资组合管理（本地存储）
- ✅ 交易历史记录（云端同步）
- ✅ 美观的紫色主题 UI
- ✅ 多股票曲线图（可切换显示）

### 后端功能
- ✅ SQLite 数据库持久化
- ✅ RESTful API 接口
- ✅ WebSocket 实时通信
- ✅ 交易记录全局同步

## 技术栈

### 前端
- React 18 + TypeScript
- Vite 7
- Material-UI 6
- Recharts（图表）
- Socket.io Client

### 后端
- Node.js 20
- Express 4
- Socket.io 4
- SQLite 3
- TypeScript

## API 接口

### 交易管理
- `GET /api/transactions/all` - 获取所有交易记录
- `POST /api/transactions` - 创建新交易

### WebSocket 事件
- `transaction` - 实时交易广播

## 数据库结构

### transactions 表
- id: 交易唯一标识
- type: 买入/卖出
- symbol: 股票代码
- name: 股票名称
- shares: 股数
- price: 价格
- total: 总额
- timestamp: 时间

## 使用说明

### 访问网站
1. 打开浏览器访问：http://1.15.36.79
2. 直接使用，无需登录
3. 所有用户的交易记录会实时同步显示

### 实时同步说明
- 所有交易记录实时同步到云端数据库
- 任何交易操作都会广播给所有在线用户
- "交易记录"页面显示所有交易记录
- 通过 WebSocket 实现无延迟更新
- 投资组合数据存储在本地（浏览器）

## 部署方式

### 方式一：使用 Docker Compose（推荐）

1. 构建镜像：
```bash
docker-compose build
```

2. 启动服务：
```bash
docker-compose up -d
```

3. 查看日志：
```bash
docker-compose logs -f
```

4. 停止服务：
```bash
docker-compose down
```

### 方式二：使用 Docker

1. 构建镜像：
```bash
docker build -t stock-trader .
```

2. 运行容器：
```bash
docker run -d \
  --name stock-trader \
  -p 80:80 \
  -p 3001:3001 \
  -v $(pwd)/data:/app/data \
  --restart unless-stopped \
  stock-trader
```

3. 查看日志：
```bash
docker logs -f stock-trader
```

## 部署状态

- 前端端口：80（HTTP）
- 后端端口：3001（API + WebSocket）
- 数据库：SQLite（持久化存储）
- 服务器：腾讯云轻量应用服务器
- 健康检查：http://服务器IP:3001/api/health

## 注意事项

1. 无需登录，直接使用
2. 初始现金：100,000 元（本地存储）
3. 交易记录在所有用户间共享
4. 数据存储在服务器 SQLite 数据库中
5. 需要后端服务正常运行才能使用完整功能
