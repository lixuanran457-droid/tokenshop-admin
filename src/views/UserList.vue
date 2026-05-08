<template>
  <div class="user-list">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">用户管理</h2>
    </div>

    <!-- 搜索表单 -->
    <a-card class="mb-4" :bordered="false">
      <a-form layout="inline" :model="searchForm">
        <a-form-item label="关键词">
          <a-input
            v-model:value="searchForm.keyword"
            placeholder="用户名/邮箱/手机号"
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

    <!-- 用户列表 -->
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
          <template v-if="column.key === 'avatar'">
            <a-avatar :size="40">
              {{ record.username?.[0]?.toUpperCase() }}
            </a-avatar>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'active' ? 'green' : 'red'">
              {{ record.status === 'active' ? '正常' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'balance'">
            <span class="text-green-600 font-medium">
              ¥{{ record.balance?.toFixed(2) || '0.00' }}
            </span>
          </template>
          <template v-else-if="column.key === 'createdAt'">
            {{ formatDate(record.createdAt) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleView(record)">
                查看
              </a-button>
              <a-button
                v-if="record.status === 'active'"
                type="link"
                size="small"
                danger
                @click="handleDisable(record)"
              >
                禁用
              </a-button>
              <a-button
                v-else
                type="link"
                size="small"
                @click="handleEnable(record)"
              >
                启用
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 用户详情弹窗 -->
    <a-modal
      v-model:open="detailVisible"
      title="用户详情"
      :footer="null"
      width="600px"
    >
      <a-descriptions :column="2" bordered v-if="currentUser">
        <a-descriptions-item label="用户ID">
          {{ currentUser.id }}
        </a-descriptions-item>
        <a-descriptions-item label="用户名">
          {{ currentUser.username }}
        </a-descriptions-item>
        <a-descriptions-item label="邮箱">
          {{ currentUser.email }}
        </a-descriptions-item>
        <a-descriptions-item label="手机号">
          {{ currentUser.phone || '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="余额">
          <span class="text-green-600 font-medium">
            ¥{{ currentUser.balance?.toFixed(2) || '0.00' }}
          </span>
        </a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="currentUser.status === 'active' ? 'green' : 'red'">
            {{ currentUser.status === 'active' ? '正常' : '禁用' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="创建时间" :span="2">
          {{ formatDate(currentUser.createdAt) }}
        </a-descriptions-item>
        <a-descriptions-item label="更新时间" :span="2">
          {{ formatDate(currentUser.updatedAt) }}
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { getUserList, disableUser, enableUser, updateUser } from '@/api/user'
import { formatDate } from '@/utils'
import type { User, PaginationParams, PaginatedResponse } from '@/types'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentUser = ref<User | null>(null)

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

const dataSource = ref<User[]>([])

const columns = [
  { title: '头像', key: 'avatar', width: 80 },
  { title: '用户名', dataIndex: 'username', key: 'username' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '手机号', dataIndex: 'phone', key: 'phone' },
  { title: '余额', key: 'balance', width: 120 },
  { title: '状态', key: 'status', width: 100 },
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
    const res: PaginatedResponse<User> = await getUserList(params)
    dataSource.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error('Failed to fetch users:', error)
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

const handleView = (record: User) => {
  currentUser.value = record
  detailVisible.value = true
}

const handleDisable = (record: User) => {
  Modal.confirm({
    title: '确认禁用',
    content: `确定要禁用用户 ${record.username} 吗？`,
    onOk: async () => {
      try {
        await disableUser(record.id)
        message.success('禁用成功')
        fetchData()
      } catch (error) {
        message.error('禁用失败')
      }
    }
  })
}

const handleEnable = (record: User) => {
  Modal.confirm({
    title: '确认启用',
    content: `确定要启用用户 ${record.username} 吗？`,
    onOk: async () => {
      try {
        await enableUser(record.id)
        message.success('启用成功')
        fetchData()
      } catch (error) {
        message.error('启用失败')
      }
    }
  })
}

onMounted(() => {
  fetchData()
})
</script>
