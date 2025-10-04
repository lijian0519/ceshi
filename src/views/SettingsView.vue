<template>
  <div class="settings-container">
    <h1>系统设置</h1>
    
    <div class="settings-content">
      <el-form 
        ref="settingsFormRef" 
        :model="mqttConfig" 
        label-width="100px"
        size="default"
      >
        <el-card class="connection-config-card">
          <template #header>
            <div class="card-header">
              <span>连接配置</span>
            </div>
          </template>
          
          <div class="form-row">
            <el-form-item label="服务器地址" prop="server" :rules="[{ required: true, message: '请输入服务器地址', trigger: 'blur' }]">
              <el-input v-model="mqttConfig.server" placeholder="请输入MQTT服务器地址" />
            </el-form-item>
            
            <el-form-item label="端口" prop="port" :rules="[{ required: true, message: '请输入端口号', trigger: 'blur' }]">
              <el-input v-model="mqttConfig.port" placeholder="请输入端口号" style="width: 120px;" />
            </el-form-item>
          </div>
          
          <el-form-item label="客户端ID" prop="clientId" :rules="[{ required: true, message: '请输入客户端ID', trigger: 'blur' }]">
            <el-input v-model="mqttConfig.clientId" placeholder="请输入客户端ID" />
          </el-form-item>
        </el-card>
        
        <el-card class="security-config-card">
          <template #header>
            <div class="card-header">
              <span>安全设置</span>
            </div>
          </template>
          
          <div class="form-row">
            <el-form-item label="用户名" prop="username" :rules="[{ required: true, message: '请输入用户名', trigger: 'blur' }]">
              <el-input v-model="mqttConfig.username" placeholder="请输入用户名" />
            </el-form-item>
            
            <el-form-item label="密码" prop="password" :rules="[{ required: true, message: '请输入密码', trigger: 'blur' }]">
              <el-input v-model="mqttConfig.password" type="password" placeholder="请输入密码" />
            </el-form-item>
          </div>
          
          <el-form-item>
            <el-checkbox v-model="mqttConfig.useTls">使用TLS加密</el-checkbox>
          </el-form-item>
        </el-card>
        
        <el-card class="topic-config-card">
          <template #header>
            <div class="card-header">
              <span>主题设置</span>
            </div>
          </template>
          
          <el-form-item label="发布主题" prop="publishTopic" :rules="[{ required: true, message: '请输入发布主题', trigger: 'blur' }]">
            <el-input v-model="mqttConfig.publishTopic" placeholder="请输入发布主题" />
          </el-form-item>
          
          <el-form-item label="订阅主题" prop="subscribeTopic" :rules="[{ required: true, message: '请输入订阅主题', trigger: 'blur' }]">
            <el-input v-model="mqttConfig.subscribeTopic" placeholder="请输入订阅主题" />
          </el-form-item>
        </el-card>
        
        <div class="form-actions">
          <el-button type="primary" @click="saveSettings">保存设置</el-button>
          <el-button @click="resetSettings">重置为默认值</el-button>
          <el-button type="danger" @click="resetForm">清空表单</el-button>
        </div>
      </el-form>
      
      <div class="connection-info">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>连接信息</span>
            </div>
          </template>
          
          <div class="info-item">
            <span class="info-label">连接状态:</span>
            <el-tag :type="connectionStatusType" size="small">
              {{ connectionStatusText }}
            </el-tag>
          </div>
          
          <div class="info-item" v-if="connectionError">
            <span class="info-label">错误信息:</span>
            <span class="error-text">{{ connectionError }}</span>
          </div>
          
          <div class="info-item">
            <span class="info-label">连接URL:</span>
            <code>{{ mqttUrl }}</code>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTankStore } from '../stores/tankStore'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'

const tankStore = useTankStore()
const settingsFormRef = ref<FormInstance>()

// 默认配置
const defaultConfig = {
  server: 'facf0536.ala.cn-hangzhou.emqxsl.cn',
  port: '8883',
  clientId: 'python_mqtt_client_fixed',
  username: 'lijian0630',
  password: 'wanlxs0824',
  useTls: true,
  publishTopic: 'tanks/adjustments',
  subscribeTopic: 'tanks/data'
}

// 表单数据
const mqttConfig = ref<typeof defaultConfig>({
  ...defaultConfig
})

// 计算属性
const connectionStatus = computed(() => tankStore.connectionStatus)
const connectionError = computed(() => tankStore.connectionError)
const mqttUrl = computed(() => tankStore.proxyConfig.url)

// 连接状态的样式和文本
const connectionStatusType = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return 'success'
    case 'connecting':
      return 'info'
    case 'error':
      return 'danger'
    default:
      return 'warning'
  }
})

const connectionStatusText = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return '已连接'
    case 'connecting':
      return '连接中'
    case 'error':
      return '连接错误'
    default:
      return '未连接'
  }
})

// 保存设置
const saveSettings = async () => {
  try {
    await settingsFormRef.value?.validate()
    
    // 检查是否需要断开当前连接
    const needReconnect = tankStore.isConnected
    if (needReconnect) {
      tankStore.disconnect()
    }
    
    // 将表单配置转换为代理服务器所需的格式
    const proxyUrl = mqttConfig.value.useTls 
      ? `wss://${mqttConfig.value.server}:${mqttConfig.value.port}`
      : `ws://${mqttConfig.value.server}:${mqttConfig.value.port}`
    
    // 更新store中的配置
    tankStore.proxyConfig = {
      url: proxyUrl,
      username: mqttConfig.value.username,
      password: mqttConfig.value.password,
      publishTopic: mqttConfig.value.publishTopic,
      subscribeTopic: mqttConfig.value.subscribeTopic
    }
    
    // 如果之前是连接状态，重新连接
    if (needReconnect) {
      setTimeout(() => {
        tankStore.connect()
      }, 1000)
    }
    
    ElMessage.success('设置保存成功')
    tankStore.addLog('MQTT配置已更新')
  } catch (error) {
    ElMessage.error('请检查表单填写是否正确')
  }
}

// 重置为默认值
const resetSettings = () => {
  mqttConfig.value = { ...defaultConfig }
  ElMessage.info('已重置为默认值')
}

// 清空表单
const resetForm = () => {
  settingsFormRef.value?.resetFields()
  ElMessage.info('表单已清空')
}

// 组件挂载时加载当前配置
onMounted(() => {
    // 从代理配置反向解析为表单配置
    const url = tankStore.proxyConfig.url
    const useTls = url.startsWith('wss://')
    
    // 安全地解析URL，避免undefined错误
    let server = 'facf0536.ala.cn-hangzhou.emqxsl.cn'
    let port = '8883'
    
    try {
      const urlParts = url.split('://')
      if (urlParts.length > 1) {
        const rest = urlParts[1]
        if (rest) {
          const serverPortParts = rest.split('/')[0]
          if (serverPortParts) {
            const hostParts = serverPortParts.split(':')
            server = hostParts[0] || server
            if (hostParts.length > 1) {
              port = hostParts[1] || port
            }
          }
        }
      }
    } catch (error) {
      console.error('解析URL失败:', error)
    }
    
    mqttConfig.value = {
      server: server,
      port: port,
      clientId: 'python_mqtt_client_fixed',
      username: tankStore.proxyConfig.username,
      password: tankStore.proxyConfig.password,
      useTls: useTls,
      publishTopic: tankStore.proxyConfig.publishTopic,
      subscribeTopic: tankStore.proxyConfig.subscribeTopic
    }
  })
</script>

<style scoped>
.settings-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.settings-container h1 {
  margin-bottom: 20px;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.settings-content {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 20px;
}

.connection-config-card,
.security-config-card,
.topic-config-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}

.form-row .el-form-item {
  flex: 1;
  margin-bottom: 0;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.connection-info {
  position: sticky;
  top: 20px;
}

.info-item {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  width: 80px;
  font-weight: 500;
  color: #606266;
}

.error-text {
  color: #f56c6c;
  flex: 1;
  word-break: break-all;
}

.info-item code {
  background-color: #f5f5f5;
  padding: 2px 4px;
  border-radius: 3px;
  font-size: 12px;
  color: #606266;
  flex: 1;
  word-break: break-all;
}

@media (max-width: 768px) {
  .settings-content {
    grid-template-columns: 1fr;
  }
  
  .connection-info {
    position: static;
  }
  
  .form-row {
    flex-direction: column;
    gap: 15px;
  }
}
</style>