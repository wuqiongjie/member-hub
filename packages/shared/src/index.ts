// Day 10 会在这里放前后端共享的 DTO / 类型定义。
// Day 3 先定义统一响应体，供服务端与后续前端共用。

export interface ApiResponse<T> {
  code: number;
  data: T | null;
  message: string;
}

export interface HealthResponse {
  status: 'ok';
  service: string;
  uptime: number;
  timestamp: string;
}
