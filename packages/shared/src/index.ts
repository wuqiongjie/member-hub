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

// Day 4：鉴权相关 DTO。前后端共用，前端 Day 8 直接复用。
export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// JWT payload：sub 存用户 id，role 存角色名，均非敏感信息。
export interface JwtPayload {
  sub: number;
  email: string;
  role: string;
}

// 对外暴露的用户，绝不包含 password。
export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: { id: number; name: string };
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
