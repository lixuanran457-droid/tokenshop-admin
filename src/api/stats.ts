import request from '@/utils/request'
import type { Stats } from '@/types'

export function getDashboardStats() {
  return request.get<any, Stats>('/admin/stats')
}

export function getRevenueStats(params?: { dateRange?: [string, string] }) {
  return request.get<any, Array<{
    date: string
    revenue: number
    orders: number
  }>>('/admin/stats/revenue', { params })
}

export function getUserStats(params?: { dateRange?: [string, string] }) {
  return request.get<any, Array<{
    date: string
    newUsers: number
    activeUsers: number
  }>>('/admin/stats/users', { params })
}
