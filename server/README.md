# 合规检查台账系统 - 后端服务

基于 NestJS + Prisma + MySQL 的后端 API 服务。

## 技术栈

- **框架**: NestJS 10
- **语言**: TypeScript 5
- **ORM**: Prisma 5
- **数据库**: MySQL 8
- **认证**: JWT + Passport
- **文档**: Swagger

## 快速开始

### 1. 安装依赖

```bash
cd server
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填写数据库连接等配置
```

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run prisma:generate

# 执行数据库迁移
npm run prisma:migrate

# 初始化种子数据
npm run db:seed
```

### 4. 启动服务

```bash
# 开发模式
npm run start:dev

# 生产模式
npm run build
npm run start:prod
```

### 5. 访问 API 文档

启动服务后访问: http://localhost:3000/api-docs

## 项目结构

```
server/
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   └── seed.ts            # 种子数据
├── src/
│   ├── common/            # 公共模块
│   │   ├── decorators/    # 自定义装饰器
│   │   ├── guards/        # 守卫（JWT、权限）
│   │   └── prisma/        # Prisma 服务
│   ├── modules/           # 业务模块
│   │   ├── auth/          # 认证
│   │   ├── user/          # 用户管理
│   │   ├── company/       # 企业管理
│   │   ├── store/         # 门店管理
│   │   ├── template/      # 模板管理
│   │   ├── inspection/    # 巡检管理
│   │   ├── warning/       # 预警管理
│   │   ├── record/        # 台账管理
│   │   ├── dashboard/     # 数据看板
│   │   ├── subscription/  # 订阅支付
│   │   └── common/        # 通用接口
│   ├── app.module.ts      # 根模块
│   └── main.ts            # 入口
├── .env.example           # 环境变量模板
├── package.json
└── tsconfig.json
```

## API 模块

| 模块 | 路径 | 说明 |
|------|------|------|
| 认证 | /auth | 登录、注册、Token刷新 |
| 用户 | /users | 用户CRUD |
| 企业 | /companies | 企业信息 |
| 门店 | /stores | 门店CRUD |
| 模板 | /templates | 检查模板管理 |
| 巡检 | /inspections | 任务和记录 |
| 预警 | /warnings | 预警处理 |
| 台账 | /records | 记录导出 |
| 看板 | /dashboard | 统计数据 |
| 订阅 | /subscriptions | 套餐支付 |
| 通用 | /common | 行业、上传 |

## 开发说明

### 开发环境验证码

开发环境可使用万能验证码 `888888` 进行登录测试。

### 演示账号

- 手机号: `13800138000`
- 验证码: `888888`

### 数据库管理

```bash
# 查看数据库
npm run prisma:studio

# 重置数据库
npx prisma migrate reset
```
