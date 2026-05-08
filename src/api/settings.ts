import request from '@/utils/request'
import type { SystemConfig } from '@/types'

export function getSettings() {
  return request.get<any, SystemConfig[]>('/admin/settings')
}

export function updateSettings(data: SystemConfig[]) {
  return request.put<any, void>('/admin/settings', data)
}

export function getPaymentConfig() {
  return request.get<any, Record<string, string>>('/admin/settings/payment')
}

export function updatePaymentConfig(data: Record<string, string>) {
  return request.put<any, void>('/admin/settings/payment', data)
}

export function getCommonConfig() {
  return request.get<any, Record<string, string>>('/admin/settings/common')
}

export function updateCommonConfig(data: Record<string, string>) {
  return request.put<any, void>('/admin/settings/common', data)
}
