// Day 4 接口测试：health + 鉴权三件套。
// 用 Supertest 直接测 createApp()，不监听端口；数据在 globalSetup 复制的 test.db 上。

import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { prisma } from '../lib/prisma.js';

const app = createApp();

// seed 管理员已在库，密码为 Seed@123456。
const ADMIN = { email: 'admin@member-hub.dev', password: 'Seed@123456' };

describe('GET /health', () => {
  it('返回统一响应，code=0 且 status=ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(res.body.data.status).toBe('ok');
  });
});

describe('POST /auth/register', () => {
  it('成功注册返回 201、token 与不含密码的用户', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'vitest-new@example.com', password: 'secret123', name: '测试用户' });

    expect(res.status).toBe(201);
    expect(res.body.code).toBe(0);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe('vitest-new@example.com');
    expect(res.body.data.user).not.toHaveProperty('password');
    expect(res.body.data.user.role.name).toBe('member');

    // 落库后密码必须是哈希，不能是明文。
    const saved = await prisma.user.findUnique({ where: { email: 'vitest-new@example.com' } });
    expect(saved?.password).not.toBe('secret123');
    expect(saved?.password.startsWith('$2')).toBe(true);
  });

  it('重复邮箱返回 409', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ email: ADMIN.email, password: 'secret123', name: '重名' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe(409);
  });

  it('参数不合法返回 400', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'not-an-email', password: '123', name: '' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe(400);
  });
});

describe('POST /auth/login', () => {
  it('正确密码返回 200 与 token，用户不含密码', async () => {
    const res = await request(app).post('/auth/login').send(ADMIN);
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe(ADMIN.email);
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('错误密码返回 401，消息不泄露用户是否存在', async () => {
    const wrongPwd = await request(app)
      .post('/auth/login')
      .send({ email: ADMIN.email, password: 'wrongpass' });
    const noUser = await request(app)
      .post('/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrongpass' });

    expect(wrongPwd.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect(wrongPwd.body.message).toBe(noUser.body.message);
  });
});

describe('GET /auth/me', () => {
  it('无 token 返回 401', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe(401);
  });

  it('携带有效 token 返回当前用户', async () => {
    const login = await request(app).post('/auth/login').send(ADMIN);
    const token = login.body.data.token as string;

    const res = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(res.body.data.email).toBe(ADMIN.email);
    expect(res.body.data.role.name).toBe('admin');
  });

  it('篡改 token 返回 401', async () => {
    const login = await request(app).post('/auth/login').send(ADMIN);
    const token = (login.body.data.token as string).slice(0, -3) + 'xxx';

    const res = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid or expired token');
  });
});
