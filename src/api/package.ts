import request from '@/utils/request'
import type { Package, PaginationParams, PaginatedResponse } from '@/types'

export function getPackageList(params?: PaginationParams) {
  return request.get<any, PaginatedResponse<Package>>('/admin/packages', { params })
}

export function getPackageById(id: number) {
  return request.get<any, Package>(`/admin/packages/${id}`)
}

export function createPackage(data: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) {
  return request.post<any, Package>('/admin/packages', data)
}

export function updatePackage(id: number, data: Partial<Package>) {
  return request.put<any, Package>(`/admin/packages/${id}`, data)
}

export function deletePackage(id: number) {
  return request.delete<any, void>(`/admin/packages/${id}`)
}

export function togglePackageStatus(id: number, status: 'enabled' | 'disabled') {
  return request.put<any, void>(`/admin/packages/${id}/status`, { status })
}
