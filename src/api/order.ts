import request from '@/utils/request'
import type { Order, PaginationParams, PaginatedResponse } from '@/types'

export interface OrderListParams extends PaginationParams {
  status?: string
  dateRange?: [string, string]
}

export function getOrderList(params: OrderListParams) {
  return request.get<any, PaginatedResponse<Order>>('/admin/orders', { params })
}

export function getOrderById(id: number) {
  return request.get<any, Order>(`/admin/orders/${id}`)
}

export function updateOrderStatus(id: number, status: string) {
  return request.put<any, Order>(`/admin/orders/${id}/status`, { status })
}
