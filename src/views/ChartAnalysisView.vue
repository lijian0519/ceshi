<template>
  <div class="chart-container">
    <h1>图表分析</h1>
    
    <div class="chart-controls">
      <el-form inline>
        <el-form-item label="选择罐:">
          <el-select v-model="selectedTankIndex" placeholder="请选择罐">
            <el-option v-for="i in 11" :key="i" :label="`罐 ${i}`" :value="i - 1" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="数据类型:">
          <el-select v-model="selectedDataType" placeholder="请选择数据类型">
            <el-option label="液位" value="level" />
            <el-option label="温度" value="temperature" />
            <el-option label="吨位" value="weight" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="时间范围:">
          <el-select v-model="timeRange" placeholder="请选择时间范围">
            <el-option label="最近1小时" value="1h" />
            <el-option label="最近6小时" value="6h" />
            <el-option label="最近24小时" value="24h" />
            <el-option label="最近7天" value="7d" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="updateChart">更新图表</el-button>
        </el-form-item>
        
        <el-form-item>
          <el-button @click="generateTestChartData">生成测试数据</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <div class="chart-content">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>{{ chartTitle }}</span>
          </div>
        </template>
        <div ref="chartRef" class="chart" style="width: 100%; height: 400px;"></div>
      </el-card>
      
      <div class="chart-stats">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>统计信息</span>
            </div>
          </template>
          
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">最小值</span>
              <span class="stat-value">{{ stats.min.toFixed(2) }}</span>
              <span class="stat-unit">{{ dataUnit }}</span>
            </div>
            
            <div class="stat-item">
              <span class="stat-label">最大值</span>
              <span class="stat-value">{{ stats.max.toFixed(2) }}</span>
              <span class="stat-unit">{{ dataUnit }}</span>
            </div>
            
            <div class="stat-item">
              <span class="stat-label">平均值</span>
              <span class="stat-value">{{ stats.avg.toFixed(2) }}</span>
              <span class="stat-unit">{{ dataUnit }}</span>
            </div>
            
            <div class="stat-item">
              <span class="stat-label">当前值</span>
              <span class="stat-value">{{ stats.current.toFixed(2) }}</span>
              <span class="stat-unit">{{ dataUnit }}</span>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import { useTankStore } from '../stores/tankStore'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import { ElMessage } from 'element-plus'

const tankStore = useTankStore()
const chartRef = ref<HTMLElement>()
let chartInstance: ECharts | null = null

// 选择参数
const selectedTankIndex = ref<number>(0)
const selectedDataType = ref<'level' | 'temperature' | 'weight'>('level')
const timeRange = ref<string>('6h')

// 图表数据
const chartData = ref<{
  xAxis: string[]
  series: number[]
}>({
  xAxis: [],
  series: []
})

// 统计信息
const stats = ref({
  min: 0,
  max: 0,
  avg: 0,
  current: 0
})

// 计算属性
const currentTank = computed(() => tankStore.tanks[selectedTankIndex.value])

const chartTitle = computed(() => {
  const tankName = `罐 ${selectedTankIndex.value + 1}`
  const dataTypeName = selectedDataType.value === 'level' ? '液位' : 
                      selectedDataType.value === 'temperature' ? '温度' : '吨位'
  return `${tankName} - ${dataTypeName}趋势图`
})

const dataUnit = computed(() => {
  switch (selectedDataType.value) {
    case 'level':
      return '%'
    case 'temperature':
      return '°C'
    case 'weight':
      return 't'
    default:
      return ''
  }
})

// 初始化图表
const initChart = () => {
  if (chartRef.value && !chartInstance) {
    chartInstance = echarts.init(chartRef.value)
    
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        }
      },
      legend: {
        data: [chartTitle.value]
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          boundaryGap: false,
          data: chartData.value.xAxis
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: dataUnit.value,
          axisLabel: {
            formatter: `{value}${dataUnit.value}`
          }
        }
      ],
      series: [
        {
          name: chartTitle.value,
          type: 'line',
          stack: 'Total',
          areaStyle: {
            opacity: 0.3
          },
          emphasis: {
            focus: 'series'
          },
          lineStyle: {
            width: 2
          },
          symbol: 'circle',
          symbolSize: 6,
          data: chartData.value.series
        }
      ]
    }
    
    chartInstance.setOption(option)
  }
}

// 更新图表
const updateChart = async () => {
  if (!chartInstance) return
  
  // 生成模拟数据（实际应用中应从API或本地存储获取）
  generateTimeSeriesData()
  
  // 重新计算统计信息
  calculateStats()
  
  // 更新图表选项
  const option = {
    legend: {
      data: [chartTitle.value]
    },
    xAxis: [
      {
        data: chartData.value.xAxis
      }
    ],
    yAxis: [
      {
        name: dataUnit.value,
        axisLabel: {
          formatter: `{value}${dataUnit.value}`
        }
      }
    ],
    series: [
      {
        name: chartTitle.value,
        data: chartData.value.series
      }
    ]
  }
  
  chartInstance.setOption(option)
}

// 生成时间序列数据
const generateTimeSeriesData = () => {
  const now = new Date()
  const dataPoints: number = timeRange.value === '1h' ? 60 : 
                           timeRange.value === '6h' ? 120 : 
                           timeRange.value === '24h' ? 144 : 168
  
  const intervalHours = parseTimeRange(timeRange.value) / dataPoints
  const xAxis: string[] = []
  const series: number[] = []
  
  // 基于当前罐的最新值生成趋势数据
  let baseValue = 50
  if (currentTank.value && currentTank.value[selectedDataType.value] !== undefined) {
    baseValue = currentTank.value[selectedDataType.value] as number
  }
  let trend = Math.random() > 0.5 ? 0.5 : -0.5 // 随机趋势方向
  
  for (let i = dataPoints - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - i * intervalHours * 60 * 60 * 1000)
    
    // 格式化时间显示
    const formattedTime = formatTime(time)
    xAxis.push(formattedTime)
    
    // 添加随机波动
    const fluctuation = (Math.random() - 0.5) * baseValue * 0.1
    baseValue += fluctuation + trend
    
    // 确保值在合理范围内
    if (selectedDataType.value === 'level') {
      baseValue = Math.max(0, Math.min(100, baseValue))
    } else if (selectedDataType.value === 'temperature') {
      baseValue = Math.max(80, Math.min(180, baseValue))
    } else if (selectedDataType.value === 'weight') {
      baseValue = Math.max(0, Math.min(200, baseValue))
    }
    
    series.push(baseValue)
  }
  
  chartData.value = { xAxis, series }
}

// 解析时间范围
const parseTimeRange = (range: string): number => {
  const hoursMap: Record<string, number> = {
    '1h': 1,
    '6h': 6,
    '24h': 24,
    '7d': 168
  }
  return hoursMap[range] || 6
}

// 格式化时间
const formatTime = (time: Date): string => {
  const hours = time.getHours().toString().padStart(2, '0')
  const minutes = time.getMinutes().toString().padStart(2, '0')
  
  if (timeRange.value === '7d') {
    const month = (time.getMonth() + 1).toString().padStart(2, '0')
    const day = time.getDate().toString().padStart(2, '0')
    return `${month}-${day} ${hours}:${minutes}`
  }
  
  return `${hours}:${minutes}`
}

// 计算统计信息
const calculateStats = () => {
  if (chartData.value.series.length === 0) {
    stats.value = { min: 0, max: 0, avg: 0, current: 0 }
    return
  }
  
  const min = Math.min(...chartData.value.series)
  const max = Math.max(...chartData.value.series)
  const avg = chartData.value.series.reduce((sum, val) => sum + val, 0) / chartData.value.series.length
  const current = chartData.value.series[chartData.value.series.length - 1] || 0
  
  stats.value = { min, max, avg, current }
}

// 生成测试图表数据
const generateTestChartData = () => {
  // 随机化当前罐的数值以生成新的测试数据
  const tank = tankStore.tanks[selectedTankIndex.value]
  if (tank) {
    tank[selectedDataType.value] = generateRandomValue(selectedDataType.value)
    updateChart()
    ElMessage.success('测试数据已生成')
  }
}

// 生成随机值
const generateRandomValue = (type: string): number => {
  switch (type) {
    case 'level':
      return Math.random() * 100
    case 'temperature':
      return Math.random() * 50 + 100 // 100-150°C
    case 'weight':
      return Math.random() * 100 + 50 // 50-150t
    default:
      return 50
  }
}

// 窗口大小变化时重新调整图表大小
const handleResize = () => {
  chartInstance?.resize()
}

// 组件挂载时初始化
onMounted(() => {
  nextTick(() => {
    initChart()
    generateTimeSeriesData()
    calculateStats()
    updateChart()
  })
  
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<style scoped>
.chart-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.chart-container h1 {
  margin-bottom: 20px;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.chart-controls {
  margin-bottom: 20px;
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.chart-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chart {
  min-height: 400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-stats {
  margin-top: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
}

.stat-item {
  text-align: center;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
}

.stat-label {
  display: block;
  font-size: 14px;
  color: #909399;
  margin-bottom: 5px;
}

.stat-value {
  display: inline-block;
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-right: 5px;
}

.stat-unit {
  font-size: 14px;
  color: #606266;
}

@media (max-width: 768px) {
  .chart-controls .el-form {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .chart-controls .el-form-item {
    margin-bottom: 0;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .chart {
    min-height: 300px;
  }
}
</style>