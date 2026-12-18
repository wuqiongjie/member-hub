// 每个测试进程启动前：把已 seed 的 dev.db 复制成纯净的 test.db。
// 这样每个用例都在固定的初始数据上跑，互不干扰，也不会改动 dev.db。

import { copyFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const devDb = path.join(root, 'apps/server/prisma/dev.db');
const testDb = path.join(root, 'apps/server/prisma/test.db');

export function setup(): void {
  if (!existsSync(devDb)) {
    throw new Error(`[vitest] 开发库不存在：${devDb}，请先运行 prisma migrate + seed`);
  }
  copyFileSync(devDb, testDb);
  console.log('[vitest] 已从 dev.db 复制出干净的 test.db');
}
