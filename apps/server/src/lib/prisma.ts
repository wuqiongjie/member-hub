// Prisma Client 单例：避免每次请求创建连接。
// Day 3 仅做计数查询验收；Day 11 会补连接关闭与日志。
// 测试隔离：若设置了 TEST_DATABASE_URL，则覆盖 datasource 连到测试库副本，
// 避免 Supertest 接口测试污染开发库 dev.db。生产/开发不设该变量，走 schema 默认路径。

import { PrismaClient } from '@prisma/client';

type ClientOptions = NonNullable<ConstructorParameters<typeof PrismaClient>[0]>;

const testUrl = process.env.TEST_DATABASE_URL;
const options: ClientOptions = testUrl
  ? { datasources: { db: { url: testUrl } } }
  : {};

export const prisma = new PrismaClient(options);
