// Day 4：JWT 签发与校验。
// secret 从环境变量读取，缺失时用开发默认值并在启动日志警告；Day 15 统一做配置校验。
// payload 只放非敏感字段（sub / email / role），绝不放密码。

import jwt from 'jsonwebtoken';
import type { JwtPayload as AppJwtPayload } from '@member-hub/shared';

const DEV_SECRET = 'dev-only-secret-change-me';
const secret = process.env.JWT_SECRET ?? DEV_SECRET;
const EXPIRES_IN = '1d';

if (secret === DEV_SECRET) {
  console.warn('[member-hub] JWT_SECRET 未设置，使用开发默认值（生产环境必须覆盖）');
}

export function signToken(payload: AppJwtPayload): string {
  return jwt.sign(payload, secret, { expiresIn: EXPIRES_IN });
}

// 验签失败（签名不符 / 过期 / 格式错）统一抛错，由 auth 中间件翻译成 401。
// jwt.verify 返回 string | jwt.JwtPayload，这里应用自己的 payload 形状，先经 unknown 断言。
export function verifyToken(token: string): AppJwtPayload {
  const decoded = jwt.verify(token, secret);
  return decoded as unknown as AppJwtPayload;
}
