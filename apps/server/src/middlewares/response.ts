// 响应封装中间件：把 res.ok / res.fail 挂到 Express Response 上。
// 约定：code=0 成功；非 0 与 HTTP 状态码一致（Day 11 再拆业务码）。

import type { NextFunction, Request, Response } from 'express';
import type { ApiResponse } from '@member-hub/shared';

declare global {
  namespace Express {
    interface Response {
      ok: <T>(data: T, message?: string, status?: number) => Response;
      fail: (status: number, message: string, data?: unknown) => Response;
    }
  }
}

export function responseMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.ok = <T,>(data: T, message = 'ok', status = 200): Response => {
    const body: ApiResponse<T> = { code: 0, data, message };
    return res.status(status).json(body);
  };

  res.fail = (status: number, message: string, data: unknown = null): Response => {
    const body: ApiResponse<unknown> = { code: status, data, message };
    return res.status(status).json(body);
  };

  next();
}
