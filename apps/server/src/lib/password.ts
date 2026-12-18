// Day 4：密码哈希封装。
// 选 bcryptjs 3.x：纯 JS 实现，Windows 下无需原生编译，避开 node-gyp 的坑。
// cost=10 是开发与生产都可接受的基线；调整它只会变慢，不会改变校验逻辑。

import { hash, compare } from 'bcryptjs';

const SALT_ROUNDS = 10;

export function hashPassword(plain: string): Promise<string> {
  return hash(plain, SALT_ROUNDS);
}

// bcrypt 不可逆：登录时只能拿明文与存好的哈希比对，不能「解密」出原密码。
export function verifyPassword(plain: string, hashed: string): Promise<boolean> {
  return compare(plain, hashed);
}
