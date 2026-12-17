// 业务异常携带 HTTP 状态码，错误中间件统一翻译成响应体。
// Day 4 的鉴权失败、Day 5 的参数校验都会复用它。

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}
