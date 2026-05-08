import request from '@/utils/request'
import type { User, PaginationParams, PaginatedResponse } from '@/types'

export function getUserList(params: PaginationParams) {
  return request.get<any, PaginatedResponse<User>>('/admin/users', { params })
}

export function getUserById(id: number) {
  return request.get<any, User>(`/admin/users/${id}`)
}

export function updateUser(id: number, data: Partial<User>) {
  return request.put<any, User>(`/admin/users/${id}`, data)
}

export function disableUser(id: number) {
  return request.put<any, void>(`/admin/users/${id}/disable`)
}

export function enableUser(id: number) {
  return request.put<any, void>(`/admin/users/${id}/enable`)
}
