import request from '@/utils/request'
import type { UsageRecord, PaginationParams, PaginatedResponse } from '@/types'

export interface UsageListParams extends PaginationParams {
  modelId?: number
  dateRange?: [string, string]
}

export function getUsageList(params: UsageListParams) {
  return request.get<any, PaginatedResponse<UsageRecord>>('/admin/usage', { params })
}

export function getUsageStats(params?: { dateRange?: [string, string] }) {
  return request.get<any, {
    totalInputTokens: number
    totalOutputTokens: number
    totalAmount: number
    dailyStats: Array<{
      date: string
      inputTokens: number
      outputTokens: number
      amount: number
    }>
  }>('/admin/usage/stats', { params })
}
