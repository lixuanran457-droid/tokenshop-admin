import request from '@/utils/request'
import type { LoginRequest, LoginResponse } from '@/types'

export function login(data: LoginRequest) {
  return request.post<any, LoginResponse>('/admin/auth/login', data)
}

export function logout() {
  return request.post('/admin/auth/logout')
}

export function getAdminInfo() {
  return request.get<any, LoginResponse['admin']>('/admin/auth/info')
}
