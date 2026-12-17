// Day 3：Express 启动入口。业务逻辑都在 app.ts，这里只负责监听端口与启动自检。

import { createApp } from './app.js';
import { prisma } from './lib/prisma.js';

const PORT = Number(process.env.PORT ?? 3000);
const app = createApp();

app.listen(PORT, () => {
  console.log(`[member-hub] server listening on http://localhost:${PORT}`);
  console.log(`[member-hub] try: curl http://localhost:${PORT}/health`);

  void (async () => {
    try {
      const memberCount = await prisma.member.count();
      console.log(`[member-hub] db connected, members=${memberCount}`);
    } catch (error) {
      console.error('[member-hub] db query failed:', error);
    }
  })();
});
