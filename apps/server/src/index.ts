// Day 1：零依赖的最小服务 —— 用 node:http 跑通 /health。
// Day 3 会替换成 Express/Fastify，并加入统一响应与错误中间件。

import { createServer } from 'node:http';
import type { HealthResponse } from '@member-hub/shared';

const PORT = Number(process.env.PORT ?? 3000);

function sendJson(res: import('node:http').ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

const server = createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    const payload: HealthResponse = {
      status: 'ok',
      service: 'member-hub-server',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
    sendJson(res, 200, payload);
    return;
  }

  sendJson(res, 404, { code: 404, message: 'Not Found' });
});

server.listen(PORT, () => {
  console.log(`[member-hub] server listening on http://localhost:${PORT}`);
  console.log(`[member-hub] try: curl http://localhost:${PORT}/health`);
});
