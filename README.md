# TokenShop Admin - AI API 管理后台

基于 Vue 3 + Vite + Ant Design Vue + TailwindCSS 构建的后台管理系统。

## 功能特性

- 🎨 现代化 UI 设计
- 📊 数据可视化仪表盘 (ECharts)
- 🔐 管理员认证系统
- 👥 用户管理
- 🤖 AI 模型管理
- 💰 套餐管理
- 📦 订单管理
- 📈 消费记录统计
- 🔑 API 密钥管理
- ⚙️ 系统配置

## 技术栈

- **前端框架**: Vue 3.4+
- **构建工具**: Vite 5
- **UI 组件**: Ant Design Vue 4
- **样式方案**: TailwindCSS 3
- **状态管理**: Pinia
- **路由管理**: Vue Router 4
- **图表库**: ECharts 5
- **HTTP 客户端**: Axios
- **日期处理**: Dayjs
- **开发语言**: TypeScript

## 项目结构

```
tokenshop-admin/
├── public/                  # 静态资源
├── src/
│   ├── api/                 # API 接口封装
│   │   ├── auth.ts          # 认证接口
│   │   ├── user.ts          # 用户接口
│   │   ├── model.ts         # 模型接口
│   │   ├── package.ts       # 套餐接口
│   │   ├── order.ts         # 订单接口
│   │   ├── usage.ts         # 消费记录接口
│   │   ├── apikey.ts        # API密钥接口
│   │   ├── stats.ts         # 统计接口
│   │   └── settings.ts      # 设置接口
│   ├── assets/              # 资源文件
│   ├── components/          # 通用组件
│   │   └── Layout.vue       # 布局组件
│   ├── router/              # 路由配置
│   │   └── index.ts
│   ├── store/                # 状态管理
│   │   └── user.ts
│   ├── types/               # TypeScript 类型定义
│   │   └── index.ts
│   ├── utils/               # 工具函数
│   │   ├── request.ts       # Axios 封装
│   │   └── index.ts
│   ├── views/               # 页面组件
│   │   ├── Login.vue         # 登录页
│   │   ├── Dashboard.vue    # 仪表盘
│   │   ├── UserList.vue     # 用户列表
│   │   ├── ModelList.vue    # 模型列表
│   │   ├── PackageList.vue  # 套餐列表
│   │   ├── OrderList.vue    # 订单列表
│   │   ├── UsageRecords.vue # 消费记录
│   │   ├── ApiKeys.vue      # API密钥
│   │   └── Settings.vue     # 系统设置
│   ├── App.vue
│   └── main.ts
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── tsconfig.node.json
```

## 安装运行

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## API 接口

项目需要配合后端 API 使用，默认代理到 `http://localhost:8080`。

### 认证接口
- `POST /api/admin/auth/login` - 管理员登录
- `POST /api/admin/auth/logout` - 退出登录
- `GET /api/admin/auth/info` - 获取管理员信息

### 用户管理
- `GET /api/admin/users` - 用户列表
- `GET /api/admin/users/:id` - 用户详情
- `PUT /api/admin/users/:id` - 更新用户
- `PUT /api/admin/users/:id/disable` - 禁用用户
- `PUT /api/admin/users/:id/enable` - 启用用户

### 模型管理
- `GET /api/admin/models` - 模型列表
- `POST /api/admin/models` - 添加模型
- `PUT /api/admin/models/:id` - 更新模型
- `DELETE /api/admin/models/:id` - 删除模型
- `PUT /api/admin/models/:id/status` - 更新模型状态

### 套餐管理
- `GET /api/admin/packages` - 套餐列表
- `POST /api/admin/packages` - 添加套餐
- `PUT /api/admin/packages/:id` - 更新套餐
- `DELETE /api/admin/packages/:id` - 删除套餐

### 订单管理
- `GET /api/admin/orders` - 订单列表
- `GET /api/admin/orders/:id` - 订单详情
- `PUT /api/admin/orders/:id/status` - 更新订单状态

### 消费记录
- `GET /api/admin/usage` - 消费记录列表
- `GET /api/admin/usage/stats` - 消费统计

### API密钥
- `GET /api/admin/api-keys` - API密钥列表
- `POST /api/admin/api-keys` - 创建API密钥
- `PUT /api/admin/api-keys/:id` - 更新API密钥
- `DELETE /api/admin/api-keys/:id` - 删除API密钥

### 统计数据
- `GET /api/admin/stats` - 仪表盘统计
- `GET /api/admin/stats/revenue` - 收入统计
- `GET /api/admin/stats/users` - 用户统计

### 系统设置
- `GET /api/admin/settings` - 获取设置
- `PUT /api/admin/settings` - 更新设置
- `GET /api/admin/settings/payment` - 支付配置
- `PUT /api/admin/settings/payment` - 更新支付配置
- `GET /api/admin/settings/common` - 通用配置
- `PUT /api/admin/settings/common` - 更新通用配置

## 环境变量

```env
VITE_API_BASE_URL=/api
```

## 许可证

MIT License
