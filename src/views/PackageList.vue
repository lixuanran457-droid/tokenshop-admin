<template>
  <div class="package-list">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">套餐管理</h2>
      <a-button type="primary" @click="handleAdd">
        <PlusOutlined />
        添加套餐
      </a-button>
    </div>

    <!-- 套餐列表 -->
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
          <template v-if="column.key === 'price'">
            <span class="text-green-600 font-medium text-lg">
              ¥{{ record.price?.toFixed(2) }}
            </span>
          </template>
          <template v-else-if="column.key === 'originalPrice'">
            <span v-if="record.originalPrice" class="text-gray-400 line-through">
              ¥{{ record.originalPrice?.toFixed(2) }}
            </span>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'enabled' ? 'green' : 'red'">
              {{ record.status === 'enabled' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'createdAt'">
            {{ formatDate(record.createdAt) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">
                编辑
              </a-button>
              <a-button type="link" size="small" danger @click="handleDelete(record)">
                删除
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 添加/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑套餐' : '添加套餐'"
      @ok="handleSubmit"
      :confirmLoading="submitLoading"
      width="600px"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="套餐名称" name="name">
          <a-input v-model:value="formData.name" placeholder="如：基础套餐" />
        </a-form-item>
        <a-form-item label="描述" name="description">
          <a-textarea v-model:value="formData.description" :rows="3" />
        </a-form-item>
        <a-form-item label="额度(Credits)" name="credits">
          <a-input-number
            v-model:value="formData.credits"
            :min="1"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="价格" name="price">
          <a-input-number
            v-model:value="formData.price"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="原价" name="originalPrice">
          <a-input-number
            v-model:value="formData.originalPrice"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="排序" name="sortOrder">
          <a-input-number
            v-model:value="formData.sortOrder"
            :min="0"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="状态" name="status">
          <a-switch v-model:checked="formData.status" checkedValue="enabled" uncheckedValue="disabled" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { getPackageList, createPackage, updatePackage, deletePackage } from '@/api/package'
import { formatDate } from '@/utils'
import type { Package, PaginationParams, PaginatedResponse } from '@/types'
import { PlusOutlined } from '@ant-design/icons-vue'

const loading = ref(false)
const modalVisible = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const formRef = ref()

const defaultFormData = {
  name: '',
  description: '',
  credits: 100,
  price: 0,
  originalPrice: undefined as number | undefined,
  sortOrder: 0,
  status: 'enabled' as 'enabled' | 'disabled'
}

const formData = reactive({ ...defaultFormData })

const rules = {
  name: [{ required: true, message: '请输入套餐名称' }],
  credits: [{ required: true, type: 'number', message: '请输入额度' }],
  price: [{ required: true, type: 'number', message: '请输入价格' }]
}

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`
})

const dataSource = ref<Package[]>([])

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '套餐名称', dataIndex: 'name', key: 'name' },
  { title: '额度', dataIndex: 'credits', key: 'credits', width: 100 },
  { title: '价格', key: 'price', width: 120 },
  { title: '原价', key: 'originalPrice', width: 120 },
  { title: '排序', dataIndex: 'sortOrder', key: 'sortOrder', width: 80 },
  { title: '状态', key: 'status', width: 100 },
  { title: '创建时间', key: 'createdAt', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const params: PaginationParams = {
      page: pagination.current,
      pageSize: pagination.pageSize
    }
    const res: PaginatedResponse<Package> = await getPackageList(params)
    dataSource.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error('Failed to fetch packages:', error)
  } finally {
    loading.value = false
  }
}

const handleTableChange = (pag: any) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchData()
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, defaultFormData)
  modalVisible.value = true
}

const handleEdit = (record: Package) => {
  isEdit.value = true
  Object.assign(formData, {
    id: record.id,
    name: record.name,
    description: record.description,
    credits: record.credits,
    price: record.price,
    originalPrice: record.originalPrice,
    sortOrder: record.sortOrder,
    status: record.status
  })
  modalVisible.value = true
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitLoading.value = true
    if (isEdit.value) {
      await updatePackage((formData as any).id, formData)
      message.success('更新成功')
    } else {
      await createPackage(formData)
      message.success('添加成功')
    }
    modalVisible.value = false
    fetchData()
  } catch (error) {
    console.error('Submit failed:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleDelete = (record: Package) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除套餐 "${record.name}" 吗？`,
    onOk: async () => {
      try {
        await deletePackage(record.id)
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
