<template>
  <div class="settings">
    <h2 class="text-2xl font-bold mb-6">系统设置</h2>

    <a-tabs v-model:activeKey="activeTab">
      <!-- 支付配置 -->
      <a-tab-pane key="payment" tab="支付配置">
        <a-card :bordered="false">
          <a-form
            ref="paymentFormRef"
            :model="paymentConfig"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 18 }"
          >
            <a-form-item label="支付宝开关">
              <a-switch v-model:checked="paymentConfig.alipayEnabled" />
            </a-form-item>
            <a-form-item label="支付宝AppID">
              <a-input v-model:value="paymentConfig.alipayAppId" placeholder="请输入支付宝AppID" />
            </a-form-item>
            <a-form-item label="支付宝私钥">
              <a-textarea
                v-model:value="paymentConfig.alipayPrivateKey"
                :rows="4"
                placeholder="请输入支付宝私钥"
              />
            </a-form-item>
            <a-form-item label="支付宝公钥">
              <a-textarea
                v-model:value="paymentConfig.alipayPublicKey"
                :rows="3"
                placeholder="请输入支付宝公钥"
              />
            </a-form-item>

            <a-divider />

            <a-form-item label="微信支付开关">
              <a-switch v-model:checked="paymentConfig.wxpayEnabled" />
            </a-form-item>
            <a-form-item label="微信AppID">
              <a-input v-model:value="paymentConfig.wxpayAppId" placeholder="请输入微信AppID" />
            </a-form-item>
            <a-form-item label="微信商户号">
              <a-input v-model:value="paymentConfig.wxpayMchId" placeholder="请输入微信商户号" />
            </a-form-item>
            <a-form-item label="微信API密钥">
              <a-input-password v-model:value="paymentConfig.wxpayApiKey" placeholder="请输入微信API密钥" />
            </a-form-item>

            <a-form-item :wrapper-col="{ offset: 4 }">
              <a-space>
                <a-button type="primary" @click="handleSavePayment" :loading="saving">
                  保存配置
                </a-button>
                <a-button @click="handleTestPayment">
                  测试连接
                </a-button>
              </a-space>
            </a-form-item>
          </a-form>
        </a-card>
      </a-tab-pane>

      <!-- 通用配置 -->
      <a-tab-pane key="common" tab="通用配置">
        <a-card :bordered="false">
          <a-form
            ref="commonFormRef"
            :model="commonConfig"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 18 }"
          >
            <a-form-item label="网站名称">
              <a-input v-model:value="commonConfig.siteName" placeholder="请输入网站名称" />
            </a-form-item>
            <a-form-item label="网站Logo">
              <a-input v-model:value="commonConfig.siteLogo" placeholder="请输入Logo URL" />
            </a-form-item>
            <a-form-item label="网站描述">
              <a-textarea
                v-model:value="commonConfig.siteDescription"
                :rows="3"
                placeholder="请输入网站描述"
              />
            </a-form-item>
            <a-form-item label="联系邮箱">
              <a-input v-model:value="commonConfig.contactEmail" placeholder="请输入联系邮箱" />
            </a-form-item>
            <a-form-item label="联系手机">
              <a-input v-model:value="commonConfig.contactPhone" placeholder="请输入联系电话" />
            </a-form-item>

            <a-divider />

            <a-form-item label="用户注册">
              <a-switch v-model:checked="commonConfig.allowRegister" />
            </a-form-item>
            <a-form-item label="邮箱验证">
              <a-switch v-model:checked="commonConfig.requireEmailVerify" />
            </a-form-item>
            <a-form-item label="新用户额度">
              <a-input-number
                v-model:value="commonConfig.newUserCredits"
                :min="0"
                style="width: 200px"
              />
              <span class="ml-2 text-gray-500">Credits</span>
            </a-form-item>

            <a-form-item :wrapper-col="{ offset: 4 }">
              <a-button type="primary" @click="handleSaveCommon" :loading="saving">
                保存配置
              </a-button>
            </a-form-item>
          </a-form>
        </a-card>
      </a-tab-pane>

      <!-- 模型定价 -->
      <a-tab-pane key="pricing" tab="模型定价">
        <a-card :bordered="false">
          <p class="text-gray-500 mb-4">
            在这里设置全局的价格倍率，各模型的实际价格为：模型基础价格 × 价格倍率
          </p>
          <a-form
            ref="pricingFormRef"
            :model="pricingConfig"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 18 }"
          >
            <a-form-item label="价格倍率">
              <a-input-number
                v-model:value="pricingConfig.priceMultiplier"
                :min="0.1"
                :max="10"
                :precision="2"
                style="width: 200px"
              />
              <span class="ml-2 text-gray-500">倍</span>
            </a-form-item>
            <a-form-item label="最低限价">
              <a-input-number
                v-model:value="pricingConfig.minPrice"
                :min="0"
                :precision="6"
                style="width: 200px"
              />
              <span class="ml-2 text-gray-500">元/千Token</span>
            </a-form-item>

            <a-form-item :wrapper-col="{ offset: 4 }">
              <a-button type="primary" @click="handleSavePricing" :loading="saving">
                保存配置
              </a-button>
            </a-form-item>
          </a-form>
        </a-card>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getPaymentConfig, updatePaymentConfig, getCommonConfig, updateCommonConfig } from '@/api/settings'

const activeTab = ref('payment')
const saving = ref(false)
const paymentFormRef = ref()
const commonFormRef = ref()
const pricingFormRef = ref()

const paymentConfig = reactive({
  alipayEnabled: false,
  alipayAppId: '',
  alipayPrivateKey: '',
  alipayPublicKey: '',
  wxpayEnabled: false,
  wxpayAppId: '',
  wxpayMchId: '',
  wxpayApiKey: ''
})

const commonConfig = reactive({
  siteName: 'TokenShop',
  siteLogo: '',
  siteDescription: '',
  contactEmail: '',
  contactPhone: '',
  allowRegister: true,
  requireEmailVerify: false,
  newUserCredits: 100
})

const pricingConfig = reactive({
  priceMultiplier: 1.0,
  minPrice: 0.0001
})

const fetchPaymentConfig = async () => {
  try {
    const res = await getPaymentConfig()
    Object.assign(paymentConfig, res)
  } catch (error) {
    console.error('Failed to fetch payment config:', error)
  }
}

const fetchCommonConfig = async () => {
  try {
    const res = await getCommonConfig()
    Object.assign(commonConfig, res)
  } catch (error) {
    console.error('Failed to fetch common config:', error)
  }
}

const handleSavePayment = async () => {
  saving.value = true
  try {
    await updatePaymentConfig(paymentConfig)
    message.success('支付配置保存成功')
  } catch (error) {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleTestPayment = () => {
  message.info('测试连接功能开发中...')
}

const handleSaveCommon = async () => {
  saving.value = true
  try {
    await updateCommonConfig(commonConfig)
    message.success('通用配置保存成功')
  } catch (error) {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleSavePricing = async () => {
  saving.value = true
  try {
    // 调用通用配置保存接口
    await updateCommonConfig(pricingConfig)
    message.success('模型定价保存成功')
  } catch (error) {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchPaymentConfig()
  fetchCommonConfig()
})
</script>
