<template>
  <div class="api-keys">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">API密钥管理</h2>
    </div>

    <!-- 筛选表单 -->
    <a-card class="mb-4" :bordered="false">
      <a-form layout="inline" :model="searchForm">
        <a-form-item label="关键词">
          <a-input
            v-model:value="searchForm.keyword"
            placeholder="用户名/密钥名"
            class="w-48"
            allow-clear
          />
        </a-form-item>
        <a-form-item label="状态">
          <a-select
            v-model:value="searchForm.status"
            placeholder="选择状态"
            class="w-32"
            allow-clear
          >
            <a-select-option value="active">正常</a-select-option>
            <a-select-option value="disabled">禁用</a-select-option>
          </a-select>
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

    <!-- API密钥列表 -->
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
          <template v-if="column.key === 'key'">
            <a-typography-text copyable :copyable="{ text: record.key }">
              {{ maskApiKey(record.key) }}
            </a-typography-text>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'active' ? 'green' : 'red'">
              {{ record.status === 'active' ? '正常' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'usageCount'">
            {{ record.usageCount?.toLocaleString() || 0 }}
          </template>
          <template v-else-if="column.key === 'totalAmount'">
            <span class="text-green-600 font-medium">
              ¥{{ (record.totalAmount || 0).toFixed(4) }}
            </span>
          </template>
          <template v-else-if="column.key === 'lastUsedAt'">
            {{ record.lastUsedAt ? formatDate(record.lastUsedAt) : '从未使用' }}
          </template>
          <template v-else-if="column.key === 'createdAt'">
            {{ formatDate(record.createdAt) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button
                v-if="record.status === 'active'"
                type="link"
                size="small"
                danger
                @click="handleToggleStatus(record, 'disabled')"
              >
                禁用
              </a-button>
              <a-button
                v-else
                type="link"
                size="small"
                @click="handleToggleStatus(record, 'active')"
              >
                启用
              </a-button>
              <a-button type="link" size="small" danger @click="handleDelete(record)">
                删除
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { getApiKeyList, deleteApiKey, disableApiKey, enableApiKey } from '@/api/apikey'
import { formatDate, maskApiKey } from '@/utils'
import type { ApiKey, PaginationParams, PaginatedResponse } from '@/types'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons-vue'

const loading = ref(false)

const searchForm = reactive({
  keyword: '',
  status: undefined as string | undefined
})

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`
})

const dataSource = ref<ApiKey[]>([])

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '密钥', key: 'key', width: 200, ellipsis: true },
  { title: '名称', dataIndex: 'name', key: 'name', width: 120 },
  { title: '用户名', dataIndex: 'userName', key: 'userName', width: 120 },
  { title: '使用次数', key: 'usageCount', width: 100 },
  { title: '总消费', key: 'totalAmount', width: 120 },
  { title: '状态', key: 'status', width: 100 },
  { title: '最后使用', key: 'lastUsedAt', width: 180 },
  { title: '创建时间', key: 'createdAt', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const params: PaginationParams = {
      page: pagination.current,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined
    }
    const res: PaginatedResponse<ApiKey> = await getApiKeyList(params)
    dataSource.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error('Failed to fetch API keys:', error)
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
  searchForm.status = undefined
  handleSearch()
}

const handleTableChange = (pag: any) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchData()
}

const handleToggleStatus = async (record: ApiKey, status: 'active' | 'disabled') => {
  try {
    if (status === 'disabled') {
      await disableApiKey(record.id)
    } else {
      await enableApiKey(record.id)
    }
    message.success(`${status === 'active' ? '启用' : '禁用'}成功`)
    fetchData()
  } catch (error) {
    message.error('操作失败')
  }
}

const handleDelete = (record: ApiKey) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除密钥 "${record.name}" 吗？此操作不可恢复。`,
    onOk: async () => {
      try {
        await deleteApiKey(record.id)
        message.success('删除成功')
        fetchData()
      } catch (error) {
        message.error('删除失败')
      }
    }
  })
}

onMounted(() => {
  fetchData()
})
</script>
