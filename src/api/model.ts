import request from '@/utils/request'
import type { Model, PaginationParams, PaginatedResponse } from '@/types'

export function getModelList(params?: PaginationParams) {
  return request.get<any, PaginatedResponse<Model>>('/admin/models', { params })
}

export function getModelById(id: number) {
  return request.get<any, Model>(`/admin/models/${id}`)
}

export function createModel(data: Omit<Model, 'id' | 'createdAt' | 'updatedAt'>) {
  return request.post<any, Model>('/admin/models', data)
}

export function updateModel(id: number, data: Partial<Model>) {
  return request.put<any, Model>(`/admin/models/${id}`, data)
}

export function deleteModel(id: number) {
  return request.delete<any, void>(`/admin/models/${id}`)
}

export function toggleModelStatus(id: number, status: 'enabled' | 'disabled') {
  return request.put<any, void>(`/admin/models/${id}/status`, { status })
}
