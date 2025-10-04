<template>
  <div class="dashboard-container">
    <div class="header">
      <h1>沥青罐监控系统</h1>
      <div class="connection-status">
        <el-tag :type="connectionStatusType" size="large">
          <i :class="connectionStatusIcon"></i>
          {{ connectionStatusText }}
        </el-tag>
        <el-button 
          :icon="Connection"
          :type="isConnected ? 'danger' : 'primary'"
          :loading="connectionStatus === 'connecting'"
          @click="toggleConnection"
          style="margin-left: 10px"
        >
          {{ isConnected ? '断开连接' : '连接' }}
        </el-button>
      </div>
    </div>
    
    <div class="tanks-grid">
      <div 
        v-for="(tank, index) in tanks" 
        :key="index" 
        class="tank-card"
      >
        <div class="tank-header">
          <h3>罐 {{ index + 1 }}</h3>
          <el-badge :value="tank.status === 'normal' ? '正常' : '异常'" :type="tank.status === 'normal' ? 'success' : 'danger'" />
        </div>
        
        <div class="tank-container">
          <div class="tank-graphic">
            <div 
              class="tank-level" 
              :style="{ height: tank.level + '%' }"
              :class="{ 'level-low': tank.level < 30, 'level-high': tank.level > 80 }"
            ></div>
            <div class="tank-percentage">{{ tank.level.toFixed(1) }}%</div>
          </div>
        </div>
        
        <div class="tank-data">
          <div class="data-item">
            <span class="label">温度:</span>
            <span class="value">{{ tank.temperature.toFixed(1) }}°C</span>
          </div>
          <div class="data-item">
            <span class="label">吨位:</span>
            <span class="value">{{ tank.weight.toFixed(1) }}t</span>
          </div>
          <div class="data-item">
            <span class="label">调整因子:</span>
            <span class="value">{{ (tank.adjustmentFactor || 0).toFixed(2) }}</span>
          </div>
        </div>
        
        <div class="tank-controls">
          <el-slider
            v-model="tank.adjustmentFactor"
            :min="-0.5"
            :max="0.5"
            :step="0.01"
            @change="handleAdjustmentChange(index, tank.adjustmentFactor || 0)"
            style="width: 100%"
          />
        </div>
      </div>
    </div>
    
    <div class="controls">
      <el-button type="primary" @click="publishAdjustments">发布液位调整因子</el-button>
      <el-button @click="generateTestData">生成测试数据</el-button>
    </div>
    
    <div class="log-container">
      <div class="log-header">
        <h3>日志</h3>
        <el-button type="text" @click="clearLogs">清除</el-button>
      </div>
      <el-scrollbar class="log-scrollbar">
        <div class="log-content">
          <p v-for="(log, index) in logs" :key="index" class="log-item">{{ log }}</p>
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTankStore } from '../stores/tankStore'
import { Connection } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const tankStore = useTankStore()

// 计算属性
const tanks = computed(() => tankStore.tanks)
const isConnected = computed(() => tankStore.isConnected)
const connectionStatus = computed(() => tankStore.connectionStatus)
const logs = computed(() => tankStore.logs)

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

const connectionStatusIcon = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return 'el-icon-check-circle'
    case 'connecting':
      return 'el-icon-loading'
    case 'error':
      return 'el-icon-circle-close'
    default:
      return 'el-icon-warning'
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

// 切换连接状态
const toggleConnection = () => {
  if (isConnected.value) {
    tankStore.disconnect()
  } else {
    tankStore.connect()
  }
}

// 处理调整因子变化
const handleAdjustmentChange = (index: number, factor: number) => {
  tankStore.updateAdjustmentFactor(index, factor)
}

// 发布所有调整因子
const publishAdjustments = () => {
  if (isConnected.value) {
    tankStore.publishAdjustments()
    ElMessage.success('调整因子已发布')
  } else {
    ElMessage.warning('请先连接MQTT服务器')
  }
}

// 生成测试数据
const generateTestData = () => {
  // 创建随机测试数据
  const testData = {
    tanks: Array.from({ length: 11 }, () => ({
      level: Math.random() * 100,
      temperature: Math.random() * 50 + 100, // 100-150°C
      weight: Math.random() * 50 + 50, // 50-100t
      status: Math.random() > 0.1 ? 'normal' : 'abnormal'
    }))
  }
  
  // 直接调用处理消息的方法来更新数据
  tankStore.handleMqttMessage('tanks/test', JSON.stringify(testData))
  ElMessage.success('测试数据已生成')
}

// 清除日志
const clearLogs = () => {
  tankStore.clearLogs()
}
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.connection-status {
  display: flex;
  align-items: center;
}

.tanks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.tank-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 15px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.tank-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.tank-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.tank-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.tank-container {
  height: 180px;
  margin-bottom: 15px;
  position: relative;
}

.tank-graphic {
  height: 100%;
  background: linear-gradient(to bottom, #f0f2f5 0%, #e6e9ed 100%);
  border: 2px solid #dcdfe6;
  border-radius: 4px;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
}

.tank-level {
  width: 100%;
  background: linear-gradient(to top, #409eff 0%, #66b1ff 100%);
  transition: height 0.5s ease;
  position: relative;
}

.tank-level.level-low {
  background: linear-gradient(to top, #f56c6c 0%, #f78989 100%);
}

.tank-level.level-high {
  background: linear-gradient(to top, #e6a23c 0%, #ebb563 100%);
}

.tank-percentage {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

.tank-data {
  margin-bottom: 10px;
}

.data-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 14px;
}

.data-item .label {
  color: #909399;
}

.data-item .value {
  color: #303133;
  font-weight: 500;
}

.tank-controls {
  margin-top: 10px;
}

.controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.log-container {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 15px;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.log-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.log-scrollbar {
  height: 300px;
}

.log-content {
  padding: 5px;
}

.log-item {
  margin: 5px 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .tanks-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
  
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .connection-status {
    width: 100%;
    justify-content: space-between;
  }
}
</style>