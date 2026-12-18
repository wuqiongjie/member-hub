// Day 2 seed：造权限、角色、1 管理员 + 3 会员用户，以及几条示例会员数据。
// Day 4 更新：占位密码改为 bcrypt 哈希，复用服务端同一函数保证 cost 一致。

import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password.js';

const prisma = new PrismaClient();

// 所有 seed 用户统一明文密码，便于本地登录验收；生产数据绝不会这样设置。
const SEED_PASSWORD = 'Seed@123456';

async function main(): Promise<void> {
  // 清空（按外键依赖顺序，SQLite 下先删子表）
  await prisma.member.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  // 权限：最小授权单位
  const permissions = await Promise.all(
    ['member:read', 'member:write', 'member:delete', 'user:manage'].map((code) =>
      prisma.permission.create({ data: { code, description: `${code} 权限` } }),
    ),
  );

  // 角色：管理员拥有全部权限，会员只读
  const adminRole = await prisma.role.create({
    data: {
      name: 'admin',
      description: '系统管理员',
      permissions: { connect: permissions.map((p) => ({ id: p.id })) },
    },
  });

  const memberRole = await prisma.role.create({
    data: {
      name: 'member',
      description: '普通会员',
      permissions: {
        connect: permissions.filter((p) => p.code === 'member:read').map((p) => ({ id: p.id })),
      },
    },
  });

  // 用户：1 管理员 + 3 会员。共用同一明文密码，预计算一次哈希即可复用。
  const passwordHash = await hashPassword(SEED_PASSWORD);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@member-hub.dev',
      password: passwordHash,
      name: '系统管理员',
      roleId: adminRole.id,
    },
  });

  const users = await Promise.all(
    ['张三', '李四', '王五'].map((name, i) =>
      prisma.user.create({
        data: {
          email: `member${i + 1}@member-hub.dev`,
          password: passwordHash,
          name,
          roleId: memberRole.id,
        },
      }),
    ),
  );

  // 示例会员：以管理员为创建人
  await prisma.member.createMany({
    data: [
      { name: 'Alpha 科技', email: 'contact@alpha.example', company: 'Alpha 科技', status: 'active', createdById: admin.id },
      { name: 'Beta 工作室', email: 'contact@beta.example', company: 'Beta 工作室', status: 'active', createdById: admin.id },
      { name: 'Gamma 集团', email: 'contact@gamma.example', company: 'Gamma 集团', status: 'inactive', createdById: users[0].id },
    ],
  });

  console.log('[seed] 完成：', {
    permissions: permissions.length,
    roles: 2,
    users: 1 + users.length,
    members: 3,
  });
}

main()
  .catch((e) => {
    console.error('[seed] 失败：', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
