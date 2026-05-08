import request from '@/utils/request'
import type { ApiKey, PaginationParams, PaginatedResponse } from '@/types'

export function getApiKeyList(params?: PaginationParams) {
  return request.get<any, PaginatedResponse<ApiKey>>('/admin/api-keys', { params })
}

export function getApiKeyById(id: number) {
  return request.get<any, ApiKey>(`/admin/api-keys/${id}`)
}

export function createApiKey(data: { userId: number; name: string }) {
  return request.post<any, ApiKey>('/admin/api-keys', data)
}

export function updateApiKey(id: number, data: Partial<ApiKey>) {
  return request.put<any, ApiKey>(`/admin/api-keys/${id}`, data)
}

export function deleteApiKey(id: number) {
  return request.delete<any, void>(`/admin/api-keys/${id}`)
}

export function disableApiKey(id: number) {
  return request.put<any, void>(`/admin/api-keys/${id}/disable`)
}

export function enableApiKey(id: number) {
  return request.put<any, void>(`/admin/api-keys/${id}/enable`)
}
