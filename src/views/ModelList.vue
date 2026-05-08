<template>
  <div class="model-list">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">模型管理</h2>
      <a-button type="primary" @click="handleAdd">
        <PlusOutlined />
        添加模型
      </a-button>
    </div>

    <!-- 模型列表 -->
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
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'enabled' ? 'green' : 'red'">
              {{ record.status === 'enabled' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'inputPrice'">
            ¥{{ record.inputPrice?.toFixed(6) }}/token
          </template>
          <template v-else-if="column.key === 'outputPrice'">
            ¥{{ record.outputPrice?.toFixed(6) }}/token
          </template>
          <template v-else-if="column.key === 'createdAt'">
            {{ formatDate(record.createdAt) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">
                编辑
              </a-button>
              <a-button
                v-if="record.status === 'enabled'"
                type="link"
                size="small"
                danger
                @click="handleToggleStatus(record)"
              >
                禁用
              </a-button>
              <a-button
                v-else
                type="link"
                size="small"
                @click="handleToggleStatus(record)"
              >
                启用
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 添加/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑模型' : '添加模型'"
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
        <a-form-item label="模型名称" name="name">
          <a-input v-model:value="formData.name" placeholder="如：gpt-4" />
        </a-form-item>
        <a-form-item label="供应商" name="provider">
          <a-select v-model:value="formData.provider" placeholder="选择供应商">
            <a-select-option value="OpenAI">OpenAI</a-select-option>
            <a-select-option value="Anthropic">Anthropic</a-select-option>
            <a-select-option value="Google">Google</a-select-option>
            <a-select-option value="Meta">Meta</a-select-option>
            <a-select-option value="Other">其他</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="描述" name="description">
          <a-textarea v-model:value="formData.description" :rows="3" />
        </a-form-item>
        <a-form-item label="输入价格" name="inputPrice">
          <a-input-number
            v-model:value="formData.inputPrice"
            :min="0"
            :precision="6"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="输出价格" name="outputPrice">
          <a-input-number
            v-model:value="formData.outputPrice"
            :min="0"
            :precision="6"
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
import { message } from 'ant-design-vue'
import { getModelList, createModel, updateModel, toggleModelStatus } from '@/api/model'
import { formatDate } from '@/utils'
import type { Model, PaginationParams, PaginatedResponse } from '@/types'
import { PlusOutlined } from '@ant-design/icons-vue'

const loading = ref(false)
const modalVisible = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const formRef = ref()

const defaultFormData = {
  name: '',
  provider: '',
  description: '',
  inputPrice: 0,
  outputPrice: 0,
  status: 'enabled' as 'enabled' | 'disabled'
}

const formData = reactive({ ...defaultFormData })

const rules = {
  name: [{ required: true, message: '请输入模型名称' }],
  provider: [{ required: true, message: '请选择供应商' }],
  inputPrice: [{ required: true, type: 'number', message: '请输入输入价格' }],
  outputPrice: [{ required: true, type: 'number', message: '请输入输出价格' }]
}

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`
})

const dataSource = ref<Model[]>([])

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '模型名称', dataIndex: 'name', key: 'name' },
  { title: '供应商', dataIndex: 'provider', key: 'provider', width: 120 },
  { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
  { title: '输入价格', key: 'inputPrice', width: 150 },
  { title: '输出价格', key: 'outputPrice', width: 150 },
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
    const res: PaginatedResponse<Model> = await getModelList(params)
    dataSource.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error('Failed to fetch models:', error)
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

const handleEdit = (record: Model) => {
  isEdit.value = true
  Object.assign(formData, {
    id: record.id,
    name: record.name,
    provider: record.provider,
    description: record.description,
    inputPrice: record.inputPrice,
    outputPrice: record.outputPrice,
    status: record.status
  })
  modalVisible.value = true
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitLoading.value = true
    if (isEdit.value) {
      await updateModel((formData as any).id, formData)
      message.success('更新成功')
    } else {
      await createModel(formData)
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

const handleToggleStatus = async (record: Model) => {
  const newStatus = record.status === 'enabled' ? 'disabled' : 'enabled'
  try {
    await toggleModelStatus(record.id, newStatus)
    message.success(`已${newStatus === 'enabled' ? '启用' : '禁用'}`)
    fetchData()
  } catch (error) {
    message.error('操作失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>
