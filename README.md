# 信息库会员系统（member-hub）

全栈逐日实战项目。从 0 开始，按 `notes/member-hub/逐日推进计划.md` 一天天完善，最终落地为一个线上可访问的会员管理系统。

## 当前进度

- [x] **Day 1** — monorepo 骨架 + 零依赖 `/health` 服务
- [x] Day 2 — 数据建模（Prisma schema + seed）
- [x] Day 3 — Web 框架（Express 5）与统一响应约定
- [x] **Day 4** — 注册登录与 JWT（bcrypt 哈希 + JWT 鉴权 + `/me`）
- [ ] Day 5 — 会员 CRUD
- [ ] Day 6 — RBAC 权限
- [ ] Day 7 — 前端骨架
- [ ] Day 8 — 登录页与路由守卫
- [ ] Day 9 — 会员管理页面
- [ ] Day 10 — 联调与类型共享
- [ ] Day 11 — 日志与错误处理
- [ ] Day 12 — 接口测试
- [ ] Day 13 — 容器化
- [ ] Day 14 — CI 流水线
- [ ] Day 15 — 配置与环境
- [ ] Day 16 — 部署上线
- [ ] Day 17 — 架构文档
- [ ] Day 18 — 安全与性能自检
- [ ] Day 19 — 待深化清单整理
- [ ] Day 20 — 复盘与简历升级

## 快速启动

```bash
npm install          # 安装 workspace 依赖（Windows 下无需额外包管理器）
npm run dev          # 启动 server（tsx watch，改代码自动重启）
```

另开一个终端验证：

```bash
curl http://localhost:3000/health
# HTTP 200：{"code":0,"data":{"status":"ok","service":"member-hub-server",...},"message":"ok"}

curl http://localhost:3000/health/db
# HTTP 200：{"code":0,"data":{"members":3,"users":4},"message":"ok"}

curl http://localhost:3000/not-exists
# HTTP 404：{"code":404,"data":null,"message":"Not Found: GET /not-exists"}
```

鉴权接口（Day 4）：

```bash
# 登录（seed 用户统一密码 Seed@123456）→ 200，data 含 token 与 user
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@member-hub.dev","password":"Seed@123456"}'

# 注册 → 201，注册即登录态，直接返回 token
curl -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" \
  -d '{"email":"new@example.com","password":"hello123","name":"New User"}'

# 当前用户：不带 token → 401；带 token → 200
curl http://localhost:3000/auth/me
curl http://localhost:3000/auth/me -H "Authorization: Bearer <token>"
```

响应统一为 `{code, data, message}`；成功 `code=0`，错误 `code` 与 HTTP 状态码一致。`/health/db` 是 Day 3 的临时验收接口，Day 18 前会移除或加鉴权。JWT secret 从环境变量 `JWT_SECRET` 读取，未设置时用开发默认值并在启动时警告。

类型检查：

```bash
npm run typecheck
```

接口测试（Vitest + Supertest，9 个用例）：

```bash
npm test              # 跑一次全部用例
npm run test:watch    # 监听模式
```

测试在独立的 `test.db` 上运行（由 `test/global-setup.ts` 从 `dev.db` 复制），不会污染开发库。新增接口时请同步补充用例。

重建数据库（换机器或重置数据时）：

```bash
npm run prisma:migrate -w @member-hub/server   # 应用迁移 + 生成 client
npm run seed -w @member-hub/server              # 灌入初始数据（4 权限/2 角色/4 用户/3 会员）
```

> 数据库 `apps/server/prisma/dev.db` 不进 Git，靠迁移文件 + seed 脚本重建。

## 目录结构

```
member-hub/
├── apps/
│   └── server/                  # Node 服务端
│       └── src/
│           ├── index.ts         # 启动入口 + 数据库自检
│           ├── app.ts           # Express 应用装配
│           ├── errors.ts        # HttpError
│           ├── lib/
│           │   ├── prisma.ts    # Prisma Client 单例
│           │   ├── password.ts  # bcrypt 哈希 / 校验
│           │   └── token.ts     # JWT 签发 / 验签
│           ├── middlewares/
│           │   ├── response.ts  # res.ok / res.fail 统一响应
│           │   ├── error.ts     # 404 兜底 + 错误中间件
│           │   └── auth.ts      # 鉴权中间件，注入 req.user
│           └── routes/
│               ├── auth.ts      # register / login / me
│               └── auth.test.ts # 接口测试（9 个用例）
├── packages/
│   └── shared/                  # 前后端共享类型（Day 10 扩展）
│       └── src/index.ts         # ApiResponse / HealthResponse / 鉴权 DTO
├── test/
│   └── global-setup.ts          # 从 dev.db 复制出干净的 test.db
├── vitest.config.mts            # Vitest 配置（测试库路径、并行策略）
├── package.json                 # npm workspaces 根配置
└── tsconfig.base.json           # 共享 TS 基础配置
```

## 约定

- 每完成一天，勾选上面的进度项，并在 `notes/member-hub/逐日推进计划.md` 的进度表打勾。
- 遇到"能用但没懂"的点，记进 `notes/待深化清单.md`，留给阶段二专题，不阻塞当天推进。
