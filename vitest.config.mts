// Vitest 配置（Day 4 提前引入，原计划 Day 12）。
// 测试隔离：globalSetup 把已 seed 的 dev.db 复制为 test.db，测试进程通过
// TEST_DATABASE_URL 覆盖 datasource 连副本，绝不污染开发库。
// 关键：测试均在同一份 test.db 上顺序执行，关闭文件级并行避免写冲突。

import { defineConfig } from 'vitest/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const testDbAbs = path.join(root, 'apps/server/prisma/test.db').replace(/\\/g, '/');

export default defineConfig({
  test: {
    environment: 'node',
    include: ['apps/server/src/**/*.test.ts'],
    globalSetup: ['./test/global-setup.ts'],
    env: {
      TEST_DATABASE_URL: `file:${testDbAbs}`,
      JWT_SECRET: 'vitest-secret-key-do-not-use-in-prod',
    },
    fileParallelism: false,
    pool: 'forks',
  },
});
