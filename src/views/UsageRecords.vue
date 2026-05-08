<template>
  <div class="usage-records">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">消费记录</h2>
    </div>

    <!-- 统计卡片 -->
    <a-row :gutter="[16, 16]" class="mb-6">
      <a-col :xs="24" :sm="8">
        <a-card class="bg-gradient-to-r from-blue-500 to-blue-600 text-white" :bordered="false">
          <div class="text-center">
            <p class="text-blue-100">总输入Token</p>
            <p class="text-2xl font-bold">{{ formatTokens(stats.totalInputTokens) }}</p>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card class="bg-gradient-to-r from-green-500 to-green-600 text-white" :bordered="false">
          <div class="text-center">
            <p class="text-green-100">总输出Token</p>
            <p class="text-2xl font-bold">{{ formatTokens(stats.totalOutputTokens) }}</p>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card class="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white" :bordered="false">
          <div class="text-center">
            <p class="text-yellow-100">总消费金额</p>
            <p class="text-2xl font-bold">¥{{ (stats.totalAmount || 0).toLocaleString() }}</p>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <!-- 筛选表单 -->
    <a-card class="mb-4" :bordered="false">
      <a-form layout="inline" :model="searchForm">
        <a-form-item label="关键词">
          <a-input
            v-model:value="searchForm.keyword"
            placeholder="用户名/模型名"
            class="w-48"
            allow-clear
          />
        </a-form-item>
        <a-form-item label="模型">
          <a-select
            v-model:value="searchForm.modelId"
            placeholder="选择模型"
            class="w-40"
            allow-clear
          >
            <a-select-option v-for="m in models" :key="m.id" :value="m.id">
              {{ m.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="日期范围">
          <a-range-picker v-model:value="searchForm.dateRange" />
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="handleSearch">
              <SearchOutlined />
              搜索
            </a-button>
            <a-button @click="handleReset">
              <ReloadOutlined />
              重置
            </a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- 消费记录列表 -->
    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="dataSource"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
        rowKey="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'inputTokens'">
            {{ formatTokens(record.inputTokens) }}
          </template>
          <template v-else-if="column.key === 'outputTokens'">
            {{ formatTokens(record.outputTokens) }}
          </template>
          <template v-else-if="column.key === 'amount'">
            <span class="text-green-600 font-medium">
              ¥{{ record.amount?.toFixed(4) }}
            </span>
          </template>
          <template v-else-if="column.key === 'createdAt'">
            {{ formatDate(record.createdAt) }}
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getUsageList, getUsageStats, type UsageListParams } from '@/api/usage'
import { getModelList } from '@/api/model'
import { formatDate, formatTokens } from '@/utils'
import type { UsageRecord, PaginatedResponse } from '@/types'
import type { Model } from '@/types'
import type { Dayjs } from 'dayjs'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons-vue'

const loading = ref(false)

const searchForm = reactive({
  keyword: '',
  modelId: undefined as number | undefined,
  dateRange: null as [Dayjs, Dayjs] | null
})

const stats = reactive({
  totalInputTokens: 0,
  totalOutputTokens: 0,
  totalAmount: 0,
  dailyStats: [] as any[]
})

const models = ref<Model[]>([])

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`
})

const dataSource = ref<UsageRecord[]>([])

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '用户', dataIndex: 'userName', key: 'userName', width: 120 },
  { title: '模型', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '输入Token', key: 'inputTokens', width: 120 },
  { title: '输出Token', key: 'outputTokens', width: 120 },
  { title: '消费金额', key: 'amount', width: 120 },
  { title: '时间', key: 'createdAt', width: 180 }
]

const fetchStats = async () => {
  try {
    const res = await getUsageStats()
    Object.assign(stats, res)
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  }
}

const fetchModels = async () => {
  try {
    const res = await getModelList()
    models.value = res.list
  } catch (error) {
    console.error('Failed to fetch models:', error)
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const params: UsageListParams = {
      page: pagination.current,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined,
      modelId: searchForm.modelId
    }
    if (searchForm.dateRange) {
      params.dateRange = [
        searchForm.dateRange[0].format('YYYY-MM-DD'),
        searchForm.dateRange[1].format('YYYY-MM-DD')
      ]
    }
    const res: PaginatedResponse<UsageRecord> = await getUsageList(params)
    dataSource.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error('Failed to fetch usage records:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.current = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.modelId = undefined
  searchForm.dateRange = null
  handleSearch()
}

const handleTableChange = (pag: any) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchData()
}

onMounted(() => {
  fetchStats()
  fetchModels()
  fetchData()
})
</script>
