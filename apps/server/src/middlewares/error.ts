// 404 兜底 + 错误中间件。Express 靠第四个参数识别错误中间件，位置必须在所有路由之后。
// Express 5 会自动把 async 路由中的 reject 交给 next(err)。

import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors.js';

export function notFoundHandler(req: Request, res: Response): void {
  res.fail(404, `Not Found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  const isHttpError = err instanceof HttpError;
  const status = isHttpError ? err.status : 500;
  const message = isHttpError ? err.message : 'Internal Server Error';

  if (!isHttpError) {
    console.error('[member-hub] internal error:', err);
  }

  res.fail(status, message);
}
