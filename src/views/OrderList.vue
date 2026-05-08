<template>
  <div class="order-list">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">订单管理</h2>
    </div>

    <!-- 筛选表单 -->
    <a-card class="mb-4" :bordered="false">
      <a-form layout="inline" :model="searchForm">
        <a-form-item label="订单号">
          <a-input
            v-model:value="searchForm.keyword"
            placeholder="请输入订单号"
            class="w-48"
            allow-clear
          />
        </a-form-item>
        <a-form-item label="订单状态">
          <a-select
            v-model:value="searchForm.status"
            placeholder="选择状态"
            class="w-32"
            allow-clear
          >
            <a-select-option value="pending">待支付</a-select-option>
            <a-select-option value="paid">已支付</a-select-option>
            <a-select-option value="cancelled">已取消</a-select-option>
            <a-select-option value="refunded">已退款</a-select-option>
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

    <!-- 订单列表 -->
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
          <template v-if="column.key === 'orderNo'">
            <a-typography-text copyable>
              {{ record.orderNo }}
            </a-typography-text>
          </template>
          <template v-else-if="column.key === 'amount'">
            <span class="text-green-600 font-medium">
              ¥{{ record.amount?.toFixed(2) }}
            </span>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'paymentMethod'">
            {{ record.paymentMethod || '-' }}
          </template>
          <template v-else-if="column.key === 'paidAt'">
            {{ record.paidAt ? formatDate(record.paidAt) : '-' }}
          </template>
          <template v-else-if="column.key === 'createdAt'">
            {{ formatDate(record.createdAt) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleView(record)">
                详情
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 订单详情弹窗 -->
    <a-modal
      v-model:open="detailVisible"
      title="订单详情"
      :footer="null"
      width="600px"
    >
      <a-descriptions :column="2" bordered v-if="currentOrder">
        <a-descriptions-item label="订单ID">
          {{ currentOrder.id }}
        </a-descriptions-item>
        <a-descriptions-item label="订单号">
          <a-typography-text copyable>
            {{ currentOrder.orderNo }}
          </a-typography-text>
        </a-descriptions-item>
        <a-descriptions-item label="用户名">
          {{ currentOrder.userName }}
        </a-descriptions-item>
        <a-descriptions-item label="套餐名称">
          {{ currentOrder.packageName }}
        </a-descriptions-item>
        <a-descriptions-item label="金额">
          <span class="text-green-600 font-medium">
            ¥{{ currentOrder.amount?.toFixed(2) }}
          </span>
        </a-descriptions-item>
        <a-descriptions-item label="支付方式">
          {{ currentOrder.paymentMethod || '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="订单状态">
          <a-tag :color="getStatusColor(currentOrder.status)">
            {{ getStatusText(currentOrder.status) }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="支付时间">
          {{ currentOrder.paidAt ? formatDate(currentOrder.paidAt) : '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="创建时间" :span="2">
          {{ formatDate(currentOrder.createdAt) }}
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getOrderList, type OrderListParams } from '@/api/order'
import { formatDate, getStatusColor, getStatusText } from '@/utils'
import type { Order, PaginatedResponse } from '@/types'
import type { Dayjs } from 'dayjs'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentOrder = ref<Order | null>(null)

const searchForm = reactive({
  keyword: '',
  status: undefined as string | undefined,
  dateRange: null as [Dayjs, Dayjs] | null
})

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`
})

const dataSource = ref<Order[]>([])

const columns = [
  { title: '订单号', key: 'orderNo', width: 200 },
  { title: '用户', dataIndex: 'userName', key: 'userName', width: 120 },
  { title: '套餐', dataIndex: 'packageName', key: 'packageName', width: 120 },
  { title: '金额', key: 'amount', width: 120 },
  { title: '状态', key: 'status', width: 100 },
  { title: '支付方式', key: 'paymentMethod', width: 120 },
  { title: '支付时间', key: 'paidAt', width: 180 },
  { title: '创建时间', key: 'createdAt', width: 180 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const params: OrderListParams = {
      page: pagination.current,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status
    }
    if (searchForm.dateRange) {
      params.dateRange = [
        searchForm.dateRange[0].format('YYYY-MM-DD'),
        searchForm.dateRange[1].format('YYYY-MM-DD')
      ]
    }
    const res: PaginatedResponse<Order> = await getOrderList(params)
    dataSource.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error('Failed to fetch orders:', error)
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
  searchForm.dateRange = null
  handleSearch()
}

const handleTableChange = (pag: any) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchData()
}

const handleView = (record: Order) => {
  currentOrder.value = record
  detailVisible.value = true
}

onMounted(() => {
  fetchData()
})
</script>
