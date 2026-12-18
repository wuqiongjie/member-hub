// Day 4：鉴权中间件。职责边界清晰——只做身份识别，不做权限判定（那是 Day 6 的 role 中间件）。
// 流程：解析 Authorization: Bearer <token> → 验签 → 查库确认用户仍在 → 注入 req.user → next。
// 三种失败（缺头 / 格式错 / 验签失败 / 用户已删）统一抛 HttpError(401)，交给错误中间件输出统一响应。

import type { NextFunction, Request, Response } from 'express';
import type { AuthUser } from '@member-hub/shared';
import { HttpError } from '../errors.js';
import { prisma } from '../lib/prisma.js';
import { verifyToken } from '../lib/token.js';

// 通过声明合并扩展 Express.Request，让 req.user 全程有类型（不是 any）。
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// Express 5 会自动把 async 中间件中抛出的错误交给错误中间件，无需手写 try/catch → next(err)。
export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;

  if (!header) {
    throw new HttpError(401, 'Missing Authorization header');
  }

  const match = /^Bearer (.+)$/.exec(header);
  if (!match) {
    throw new HttpError(401, 'Invalid Authorization header, expected: Bearer <token>');
  }

  let payload;
  try {
    payload = verifyToken(match[1]);
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }

  // token 有效不代表用户还在：查库确认并取最新角色，避免删除用户后 token 仍可用。
  const found = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { role: { select: { id: true, name: true } } },
  });

  if (!found) {
    throw new HttpError(401, 'User not found or removed');
  }

  req.user = {
    id: found.id,
    email: found.email,
    name: found.name,
    role: found.role,
  };
  next();
}
