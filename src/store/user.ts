import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LoginRequest, LoginResponse } from '@/types'
import { login as loginApi } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('admin_token') || '')
  const adminInfo = ref<LoginResponse['admin'] | null>(null)

  const isLoggedIn = computed(() => !!token.value)

  async function login(data: LoginRequest) {
    const response = await loginApi(data)
    token.value = response.token
    adminInfo.value = response.admin
    localStorage.setItem('admin_token', response.token)
    return response
  }

  function logout() {
    token.value = ''
    adminInfo.value = null
    localStorage.removeItem('admin_token')
  }

  function setAdminInfo(info: LoginResponse['admin']) {
    adminInfo.value = info
  }

  return {
    token,
    adminInfo,
    isLoggedIn,
    login,
    logout,
    setAdminInfo
  }
})
