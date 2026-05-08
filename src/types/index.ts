// 用户类型
export interface User {
  id: number
  username: string
  email: string
  phone?: string
  balance: number
  status: 'active' | 'disabled'
  createdAt: string
  updatedAt: string
}

// 模型类型
export interface Model {
  id: number
  name: string
  provider: string
  description?: string
  inputPrice: number
  outputPrice: number
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

// 套餐类型
export interface Package {
  id: number
  name: string
  description?: string
  credits: number
  price: number
  originalPrice?: number
  status: 'enabled' | 'disabled'
  sortOrder: number
  createdAt: string
  updatedAt: string
}

// 订单类型
export interface Order {
  id: number
  orderNo: string
  userId: number
  userName: string
  packageId: number
  packageName: string
  amount: number
  status: 'pending' | 'paid' | 'cancelled' | 'refunded'
  paymentMethod?: string
  paidAt?: string
  createdAt: string
  updatedAt: string
}

// 消费记录类型
export interface UsageRecord {
  id: number
  userId: number
  userName: string
  modelId: number
  modelName: string
  inputTokens: number
  outputTokens: number
  amount: number
  createdAt: string
}

// API密钥类型
export interface ApiKey {
  id: number
  userId: number
  userName: string
  key: string
  name: string
  usageCount: number
  totalAmount: number
  status: 'active' | 'disabled'
  lastUsedAt?: string
  createdAt: string
}

// 统计数据类型
export interface Stats {
  totalUsers: number
  activeUsers: number
  totalOrders: number
  todayOrders: number
  totalRevenue: number
  todayRevenue: number
  totalApiCalls: number
  activeApiKeys: number
}

// 登录请求类型
export interface LoginRequest {
  username: string
  password: string
}

// 登录响应类型
export interface LoginResponse {
  token: string
  admin: {
    id: number
    username: string
    avatar?: string
  }
}

// 分页参数
export interface PaginationParams {
  page: number
  pageSize: number
  keyword?: string
}

// 分页响应
export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

// 系统配置类型
export interface SystemConfig {
  key: string
  value: string
  description?: string
}
