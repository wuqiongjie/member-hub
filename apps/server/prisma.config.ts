// Prisma 配置文件（Prisma 6.x 推荐写法，替代已弃用的 package.json#prisma）。
// 未来升级 Prisma 7 时无需再改这里。

import { defineConfig } from 'prisma/config';

export default defineConfig({
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
});
