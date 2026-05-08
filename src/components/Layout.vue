<template>
  <a-layout class="min-h-screen">
    <a-layout-sider
      v-model:collapsed="collapsed"
      :trigger="null"
      collapsible
      class="bg-gray-900"
    >
      <div class="logo flex items-center justify-center h-16">
        <span v-if="!collapsed" class="text-white text-lg font-bold">TokenShop</span>
        <span v-else class="text-white text-lg font-bold">TS</span>
      </div>
      <a-menu
        v-model:selectedKeys="selectedKeys"
        theme="dark"
        mode="inline"
        class="bg-gray-900"
      >
        <a-menu-item key="/dashboard" @click="router.push('/dashboard')">
          <DashboardOutlined />
          <span>仪表盘</span>
        </a-menu-item>
        <a-menu-item key="/users" @click="router.push('/users')">
          <UserOutlined />
          <span>用户管理</span>
        </a-menu-item>
        <a-menu-item key="/models" @click="router.push('/models')">
          <RobotOutlined />
          <span>模型管理</span>
        </a-menu-item>
        <a-menu-item key="/packages" @click="router.push('/packages')">
          <ShoppingOutlined />
          <span>套餐管理</span>
        </a-menu-item>
        <a-menu-item key="/orders" @click="router.push('/orders')">
          <FileTextOutlined />
          <span>订单管理</span>
        </a-menu-item>
        <a-menu-item key="/usage" @click="router.push('/usage')">
          <BarChartOutlined />
          <span>消费记录</span>
        </a-menu-item>
        <a-menu-item key="/api-keys" @click="router.push('/api-keys')">
          <KeyOutlined />
          <span>API密钥</span>
        </a-menu-item>
        <a-menu-item key="/settings" @click="router.push('/settings')">
          <SettingOutlined />
          <span>系统设置</span>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>

    <a-layout>
      <a-layout-header class="bg-white px-4 flex items-center justify-between shadow-sm">
        <div class="flex items-center">
          <MenuUnfoldOutlined
            class="text-lg cursor-pointer"
            @click="collapsed = !collapsed"
          />
        </div>
        <div class="flex items-center gap-4">
          <a-dropdown>
            <div class="flex items-center gap-2 cursor-pointer">
              <a-avatar :size="32" class="bg-primary-500">
                {{ userStore.adminInfo?.username?.[0]?.toUpperCase() || 'A' }}
              </a-avatar>
              <span class="hidden md:inline">{{ userStore.adminInfo?.username || 'Admin' }}</span>
            </div>
            <template #overlay>
              <a-menu>
                <a-menu-item key="profile">
                  <UserOutlined class="mr-2" />
                  个人中心
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout" @click="handleLogout">
                  <LogoutOutlined class="mr-2" />
                  退出登录
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>

      <a-layout-content class="m-4 p-6 bg-white rounded-lg">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/store/user'
import {
  MenuUnfoldOutlined,
  DashboardOutlined,
  UserOutlined,
  RobotOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  BarChartOutlined,
  KeyOutlined,
  SettingOutlined,
  LogoutOutlined
} from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const collapsed = ref(false)
const selectedKeys = ref<string[]>([route.path])

watch(() => route.path, (newPath) => {
  selectedKeys.value = [newPath]
})

const handleLogout = () => {
  userStore.logout()
  message.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
.logo {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
</style>
