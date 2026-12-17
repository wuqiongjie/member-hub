// Prisma Client 单例：避免每次请求创建连接。
// Day 3 仅做计数查询验收；Day 11 会补连接关闭与日志。

import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
