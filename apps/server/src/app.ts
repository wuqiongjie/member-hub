// Day 3：Express 应用装配 —— 统一响应、路由、404 与错误中间件。
// 拆出 createApp() 便于 Day 12 用 Supertest 直接测应用，不依赖端口监听。

import express from 'express';
import type { HealthResponse } from '@member-hub/shared';
import { prisma } from './lib/prisma.js';
import { responseMiddleware } from './middlewares/response.js';
import { errorHandler, notFoundHandler } from './middlewares/error.js';
import { authRouter } from './routes/auth.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());
  app.use(responseMiddleware);

  app.get('/health', (_req, res) => {
    const payload: HealthResponse = {
      status: 'ok',
      service: 'member-hub-server',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
    res.ok(payload);
  });

  // Day 4：鉴权路由（注册 / 登录 / me）。挂在 404 兜底之前。
  app.use('/auth', authRouter);

  // 临时验收接口：证明 Express 路由能读到 Prisma 数据。Day 18 前会移除或加鉴权。
  app.get('/health/db', async (_req, res) => {
    const [members, users] = await Promise.all([
      prisma.member.count(),
      prisma.user.count(),
    ]);
    res.ok({ members, users });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
