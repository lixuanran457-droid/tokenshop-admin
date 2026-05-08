<template>
  <div class="dashboard">
    <h2 class="text-2xl font-bold mb-6">仪表盘</h2>

    <!-- 统计卡片 -->
    <a-row :gutter="[16, 16]" class="mb-6">
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card" :bordered="false">
          <div class="flex items-center">
            <div class="stat-icon bg-blue-100 text-blue-600">
              <UserOutlined class="text-xl" />
            </div>
            <div class="ml-4">
              <p class="text-gray-500 text-sm">用户总数</p>
              <p class="text-2xl font-bold">{{ stats.totalUsers || 0 }}</p>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card" :bordered="false">
          <div class="flex items-center">
            <div class="stat-icon bg-green-100 text-green-600">
              <ShoppingCartOutlined class="text-xl" />
            </div>
            <div class="ml-4">
              <p class="text-gray-500 text-sm">订单总数</p>
              <p class="text-2xl font-bold">{{ stats.totalOrders || 0 }}</p>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card" :bordered="false">
          <div class="flex items-center">
            <div class="stat-icon bg-yellow-100 text-yellow-600">
              <DollarOutlined class="text-xl" />
            </div>
            <div class="ml-4">
              <p class="text-gray-500 text-sm">总收入</p>
              <p class="text-2xl font-bold">¥{{ (stats.totalRevenue || 0).toLocaleString() }}</p>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card" :bordered="false">
          <div class="flex items-center">
            <div class="stat-icon bg-purple-100 text-purple-600">
              <ApiOutlined class="text-xl" />
            </div>
            <div class="ml-4">
              <p class="text-gray-500 text-sm">活跃API密钥</p>
              <p class="text-2xl font-bold">{{ stats.activeApiKeys || 0 }}</p>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <!-- 今日数据 -->
    <a-row :gutter="[16, 16]" class="mb-6">
      <a-col :xs="24" :sm="8">
        <a-card class="bg-gradient-to-r from-blue-500 to-blue-600 text-white" :bordered="false">
          <div class="text-center">
            <p class="text-blue-100">今日订单</p>
            <p class="text-3xl font-bold">{{ stats.todayOrders || 0 }}</p>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card class="bg-gradient-to-r from-green-500 to-green-600 text-white" :bordered="false">
          <div class="text-center">
            <p class="text-green-100">今日收入</p>
            <p class="text-3xl font-bold">¥{{ (stats.todayRevenue || 0).toLocaleString() }}</p>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card class="bg-gradient-to-r from-purple-500 to-purple-600 text-white" :bordered="false">
          <div class="text-center">
            <p class="text-purple-100">活跃用户</p>
            <p class="text-3xl font-bold">{{ stats.activeUsers || 0 }}</p>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <!-- 图表 -->
    <a-row :gutter="[16, 16]">
      <a-col :xs="24" :lg="12">
        <a-card title="收入趋势" :bordered="false">
          <div ref="revenueChartRef" class="h-72"></div>
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="12">
        <a-card title="用户增长" :bordered="false">
          <div ref="userChartRef" class="h-72"></div>
        </a-card>
      </a-col>
    </a-row>

    <!-- 快捷入口 -->
    <a-row :gutter="[16, 16]" class="mt-6">
      <a-col :span="24">
        <a-card title="快捷入口" :bordered="false">
          <div class="flex flex-wrap gap-4">
            <a-button type="primary" @click="$router.push('/users')">
              <UserAddOutlined class="mr-2" />
              用户管理
            </a-button>
            <a-button type="primary" @click="$router.push('/models')">
              <RobotOutlined class="mr-2" />
              模型管理
            </a-button>
            <a-button type="primary" @click="$router.push('/packages')">
              <ShoppingOutlined class="mr-2" />
              套餐管理
            </a-button>
            <a-button type="primary" @click="$router.push('/orders')">
              <FileTextOutlined class="mr-2" />
              订单管理
            </a-button>
            <a-button type="primary" @click="$router.push('/settings')">
              <SettingOutlined class="mr-2" />
              系统设置
            </a-button>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { getDashboardStats, getRevenueStats, getUserStats } from '@/api/stats'
import type { Stats } from '@/types'
import {
  UserOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  ApiOutlined,
  UserAddOutlined,
  RobotOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  SettingOutlined
} from '@ant-design/icons-vue'

const stats = ref<Stats>({
  totalUsers: 0,
  activeUsers: 0,
  totalOrders: 0,
  todayOrders: 0,
  totalRevenue: 0,
  todayRevenue: 0,
  totalApiCalls: 0,
  activeApiKeys: 0
})

const revenueChartRef = ref<HTMLElement>()
const userChartRef = ref<HTMLElement>()
let revenueChart: echarts.ECharts | null = null
let userChart: echarts.ECharts | null = null

const initRevenueChart = (data: any[]) => {
  if (!revenueChartRef.value) return
  revenueChart = echarts.init(revenueChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.map(d => d.date),
      boundaryGap: false
    },
    yAxis: { type: 'value' },
    series: [{
      name: '收入',
      type: 'line',
      data: data.map(d => d.revenue),
      smooth: true,
      areaStyle: { opacity: 0.3 },
      itemStyle: { color: '#0ea5e9' }
    }]
  }
  revenueChart.setOption(option)
}

const initUserChart = (data: any[]) => {
  if (!userChartRef.value) return
  userChart = echarts.init(userChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['新用户', '活跃用户'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.map(d => d.date),
      boundaryGap: false
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '新用户',
        type: 'bar',
        data: data.map(d => d.newUsers),
        itemStyle: { color: '#0ea5e9' }
      },
      {
        name: '活跃用户',
        type: 'bar',
        data: data.map(d => d.activeUsers),
        itemStyle: { color: '#10b981' }
      }
    ]
  }
  userChart.setOption(option)
}

const loadData = async () => {
  try {
    const [statsRes, revenueRes, userRes] = await Promise.all([
      getDashboardStats(),
      getRevenueStats(),
      getUserStats()
    ])
    stats.value = statsRes
    initRevenueChart(revenueRes || [])
    initUserChart(userRes || [])
  } catch (error) {
    console.error('Failed to load dashboard data:', error)
  }
}

const handleResize = () => {
  revenueChart?.resize()
  userChart?.resize()
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  revenueChart?.dispose()
  userChart?.dispose()
})
</script>

<style scoped>
.stat-card {
  @apply bg-white rounded-lg shadow-sm;
}
.stat-icon {
  @apply w-12 h-12 rounded-lg flex items-center justify-center;
}
</style>
