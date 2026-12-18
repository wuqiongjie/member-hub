// Day 4：注册 / 登录 / 当前用户路由。
// 取舍：注册成功即返回 token（注册即登录态），前端少发一次请求。
// 安全：对外用户对象一律剔除 password；登录失败统一消息，避免用户名枚举。

import { Router } from 'express';
import type { AuthResponse, AuthUser, LoginInput, RegisterInput } from '@member-hub/shared';
import { HttpError } from '../errors.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { prisma } from '../lib/prisma.js';
import { signToken } from '../lib/token.js';
import { requireAuth } from '../middlewares/auth.js';

export const authRouter = Router();

// 把数据库用户转成对外安全的 AuthUser，绝不带出 password。
function toAuthUser(user: {
  id: number;
  email: string;
  name: string;
  role: { id: number; name: string };
}): AuthUser {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

function assertRegisterInput(body: unknown): asserts body is RegisterInput {
  const b = body as Partial<RegisterInput>;
  if (!b || typeof b.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) {
    throw new HttpError(400, 'Invalid email');
  }
  if (typeof b.password !== 'string' || b.password.length < 6) {
    throw new HttpError(400, 'Password must be at least 6 characters');
  }
  if (typeof b.name !== 'string' || b.name.trim().length === 0) {
    throw new HttpError(400, 'Name is required');
  }
}

function assertLoginInput(body: unknown): asserts body is LoginInput {
  const b = body as Partial<LoginInput>;
  if (!b || typeof b.email !== 'string' || typeof b.password !== 'string') {
    throw new HttpError(400, 'Email and password are required');
  }
}

// POST /auth/register —— 注册并签发 token。
authRouter.post('/register', async (req, res) => {
  assertRegisterInput(req.body);
  const { email, password, name } = req.body;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    throw new HttpError(409, 'Email already registered');
  }

  const memberRole = await prisma.role.findUnique({ where: { name: 'member' } });
  if (!memberRole) {
    throw new HttpError(500, 'Default role "member" not found, run seed first');
  }

  const user = await prisma.user.create({
    data: {
      email,
      password: await hashPassword(password),
      name: name.trim(),
      roleId: memberRole.id,
    },
    include: { role: { select: { id: true, name: true } } },
  });

  const authUser = toAuthUser(user);
  const payload: AuthResponse = {
    token: signToken({ sub: user.id, email: user.email, role: user.role.name }),
    user: authUser,
  };
  res.ok(payload, 'registered', 201);
});

// POST /auth/login —— 校验密码并签发 token。
authRouter.post('/login', async (req, res) => {
  assertLoginInput(req.body);
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: { select: { id: true, name: true } } },
  });

  // 统一失败消息：无论用户是否存在、密码是否错误，都返回同一句，避免账户枚举。
  if (!user || !(await verifyPassword(password, user.password))) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const authUser = toAuthUser(user);
  const payload: AuthResponse = {
    token: signToken({ sub: user.id, email: user.email, role: user.role.name }),
    user: authUser,
  };
  res.ok(payload, 'logged in');
});

// GET /auth/me —— 受保护接口，验证鉴权中间件注入的 req.user。
authRouter.get('/me', requireAuth, (req, res) => {
  res.ok(req.user);
});
