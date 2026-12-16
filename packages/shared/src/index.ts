// Day 10 会在这里放前后端共享的 DTO / 类型定义。
// Day 1 先定义健康检查响应体，验证 workspace 跨包类型引用可用。

export interface HealthResponse {
  status: 'ok';
  service: string;
  uptime: number;
  timestamp: string;
}
