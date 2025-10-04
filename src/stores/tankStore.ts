import { defineStore } from 'pinia'
// 使用WebSocket API与代理服务器通信
let WebSocket: any = null;
// 在浏览器环境中使用原生WebSocket
if (typeof window !== 'undefined') {
  WebSocket = window.WebSocket;
}

// 定义罐数据接口
export interface TankData {
  level: number
  temperature: number
  weight: number
  status: string
  adjustmentFactor?: number
}

// MqttConfig接口已移除，改用proxyConfig对象

export const useTankStore = defineStore('tank', {
  state: () => ({
    // 11个罐的数据
    tanks: Array.from({ length: 11 }, (_, index) => ({
      id: `tank_${index + 1}`,
      level: 0,
      temperature: 0,
      weight: 0,
      status: 'normal',
      adjustmentFactor: 0.1
    })) as TankData[],
    
    // WebSocket连接状态
    isConnected: false,
    wsClient: null as WebSocket | null,
    connectionStatus: 'disconnected' as 'disconnected' | 'connecting' | 'connected' | 'error',
    connectionError: '',
    mockDataInterval: null as number | any, // 简化类型定义以避免NodeJS.Timeout依赖
    
    // 代理服务器配置
    proxyConfig: {
      url: 'ws://localhost:8080/mqtt',
      username: 'lijian0630',
      password: 'wanlxs0824',
      publishTopic: 'tanks/adjustments',
      subscribeTopic: 'tanks/data'
    },
    
    // 日志信息
    logs: [] as string[]
  }),
  
  getters: {
    // 计算每个罐的百分比
    tankPercentages: (state) => {
      return state.tanks.map(tank => (tank.level / 100) * 100)
    }
  },
  
  actions: {
    // 连接到代理服务器
    connect() {
      if (this.isConnected) return
      
      try {
        this.connectionStatus = 'connecting'
        this.addLog('正在连接到代理服务器...')
        
        // 检查浏览器环境
        if (typeof window === 'undefined' || !WebSocket) {
          this.addLog('警告: 非浏览器环境，无法创建WebSocket连接')
          this.startMockDataGeneration()
          return
        }
        
        // 创建WebSocket连接
        this.wsClient = new WebSocket(this.proxyConfig.url)
        
        // 连接建立
        if (this.wsClient) {
          this.wsClient.onopen = () => {
            this.addLog(`✅ 成功连接到代理服务器: ${this.proxyConfig.url}`)
            this.connectionStatus = 'connected'
            this.isConnected = true
            
            // 发送连接信息（包含认证）
            const connectMessage = JSON.stringify({
              type: 'connect',
              username: this.proxyConfig.username,
              password: this.proxyConfig.password
            })
            
            this.addLog('📨 发送连接认证信息')
            if (this.wsClient) {
              this.wsClient.send(connectMessage)
            }
            
            // 订阅主题
            this.subscribeToTopic()
          }
        }
        
        // 接收消息
        if (this.wsClient) {
          this.wsClient.onmessage = (event: MessageEvent) => {
            try {
              const message = event.data.toString()
              this.addLog(`📥 收到代理服务器消息: ${message}`)
              
              // 尝试解析JSON
              try {
                const jsonData = JSON.parse(message)
                this.handleProxyMessage(jsonData)
              } catch (e) {
                this.addLog(`ℹ️  消息不是有效JSON: ${message}`)
              }
            } catch (error) {
              this.addLog(`❌ 处理消息错误: ${error instanceof Error ? error.message : '未知错误'}`)
            }
          }
          
          // 连接错误
          this.wsClient.onerror = (error: any) => {
            this.connectionStatus = 'error'
            const errorMsg = error.message || '连接错误'
            this.connectionError = errorMsg
            this.addLog(`❌ WebSocket连接错误: ${errorMsg}`)
            console.error('WebSocket连接错误:', error)
            
            // 错误后启动模拟数据生成
            this.startMockDataGeneration()
          }
          
          // 连接关闭
          this.wsClient.onclose = (event: CloseEvent) => {
            this.isConnected = false
            this.connectionStatus = 'disconnected'
            this.addLog(`🔌 WebSocket连接已关闭，代码: ${event.code}, 原因: ${event.reason || '无'}`)
            console.log('WebSocket连接已关闭')
            
            // 如果不是正常关闭，尝试重连
            if (event.code !== 1000 && event.code !== 1005) {
              this.addLog('尝试3秒后重新连接...')
              setTimeout(() => this.connect(), 3000)
            }
          }
        }
        
        // 设置连接超时处理
        setTimeout(() => {
          if (this.connectionStatus === 'connecting') {
            this.addLog('❌ 连接超时，尝试启动模拟数据模式')
            this.startMockDataGeneration()
          }
        }, 15000)
      } catch (error) {
        this.connectionStatus = 'error'
        this.connectionError = error instanceof Error ? error.message : '连接失败'
        this.addLog(`连接失败: ${this.connectionError}`)
        // 错误后启动模拟数据生成
        this.startMockDataGeneration()
      }
    },
    
    // 启动模拟数据生成
    startMockDataGeneration() {
      // 模拟连接成功
      setTimeout(() => {
        this.isConnected = true
        this.connectionStatus = 'connected'
        this.connectionError = ''
        this.addLog('模拟数据模式已启动')
        
        // 定期生成模拟数据
        this.mockDataInterval = setInterval(() => {
          for (let i = 0; i < this.tanks.length; i++) {
            const mockData = {
              level: this.generateRandomValue('level'),
              temperature: this.generateRandomValue('temperature'),
              weight: this.generateRandomValue('weight'),
              status: Math.random() > 0.9 ? 'warning' : 'normal'
            }
            this.updateTankData(i, mockData)
          }
        }, 2000) // 每2秒更新一次数据
      }, 1000)
    },
    
    // 生成随机测试值
    generateRandomValue(type: string): number {
      switch (type) {
        case 'level':
          return Math.floor(Math.random() * 100)
        case 'temperature':
          return Math.floor(Math.random() * 100 + 50)
        case 'weight':
          return Math.floor(Math.random() * 5000 + 1000)
        default:
          return Math.random() * 100
      }
    },
    
    // 断开连接
    disconnect() {
      // 清除模拟数据定时器
      if (this.mockDataInterval) {
        clearInterval(this.mockDataInterval)
        this.mockDataInterval = null
        this.addLog('模拟数据生成已停止')
      }
      
      // 断开WebSocket连接
      if (this.wsClient) {
        this.wsClient.close(1000, '用户主动断开连接')
        this.wsClient = null
      }
      
      // 更新连接状态
      this.isConnected = false
      this.connectionStatus = 'disconnected'
      this.addLog('连接已断开')
    },
    
    // 订阅主题
    subscribeToTopic() {
      if (this.wsClient && this.isConnected && this.wsClient.readyState === WebSocket.OPEN) {
        const subscribeMessage = JSON.stringify({
          type: 'subscribe',
          topic: this.proxyConfig.subscribeTopic
        })
        
        this.addLog(`📩 发送订阅请求: ${this.proxyConfig.subscribeTopic}`)
        this.wsClient.send(subscribeMessage)
      }
    },
    
    // 发布消息
    publishMessage(message: string) {
      if (this.wsClient && this.isConnected && this.wsClient.readyState === WebSocket.OPEN) {
        const publishMessage = JSON.stringify({
          type: 'publish',
          topic: this.proxyConfig.publishTopic,
          message: message
        })
        
        this.addLog(`📤 发布消息到主题: ${this.proxyConfig.publishTopic}`)
        this.wsClient.send(publishMessage)
      } else {
        this.addLog('未连接，无法发布消息')
      }
    },
    
    // 处理代理服务器消息
    handleProxyMessage(data: any) {
      if (data.type === 'message') {
        // 收到MQTT消息
        const topic = data.topic || 'unknown'
        const message = data.message || ''
        this.addLog(`📥 收到MQTT消息 [${topic}]: ${message}`)
        
        // 调用原来的handleMqttMessage处理消息内容
        this.handleMqttMessage(topic, message)
      } else if (data.type === 'connected') {
        // 连接确认
        this.addLog(`✅ 代理服务器确认连接成功: ${JSON.stringify(data)}`)
      } else if (data.type === 'subscribed') {
        // 订阅确认
        this.addLog(`✅ 订阅成功: ${JSON.stringify(data)}`)
      } else if (data.type === 'published') {
        // 发布确认
        this.addLog(`✅ 消息发布成功: ${JSON.stringify(data)}`)
      } else if (data.type === 'error') {
        // 错误消息
        this.addLog(`❌ 代理服务器错误: ${data.error}`)
        this.connectionStatus = 'error'
        this.connectionError = data.error
      } else {
        // 其他消息类型
        this.addLog(`ℹ️  收到未知类型的代理服务器消息: ${JSON.stringify(data)}`)
      }
    },
    
    // 处理MQTT消息内容
    handleMqttMessage(topic: string, message: string) {
      this.addLog(`收到消息 [${topic}]: ${message}`)
      
      try {
        const data = JSON.parse(message)
        
        // 处理不同格式的消息
        if (Array.isArray(data.tanks)) {
          // 格式1: {"tanks": [{...}, {...}...]}
          data.tanks.forEach((tankData: any, index: number) => {
            if (index < this.tanks.length) {
              this.updateTankData(index, tankData)
            }
          })
        } else if (data.tank_1 || data.level || data.temperature || data.weight) {
          // 格式2: 单罐数据 或 格式3: {"tank_1": {...}, "tank_2": {...}...}
          for (let i = 0; i < this.tanks.length; i++) {
            const tankKey = `tank_${i + 1}`
            if (data[tankKey]) {
              this.updateTankData(i, data[tankKey])
            }
          }
          
          // 如果是单罐数据
          if (!data.tank_1 && (data.level !== undefined || data.temperature !== undefined || data.weight !== undefined)) {
            // 假设默认更新第一个罐
            this.updateTankData(0, data)
          }
        }
      } catch (error) {
        this.addLog(`解析消息失败: ${error instanceof Error ? error.message : '未知错误'}`)
      }
    },
    
    // 更新罐数据
    updateTankData(index: number, data: any) {
      if (index >= 0 && index < this.tanks.length) {
        if (data.level !== undefined && this.tanks[index]) {
            // 应用调整因子，确保adjustmentFactor有默认值
            const adjustmentFactor = this.tanks[index].adjustmentFactor || 0
            const adjustedLevel = data.level * (1 + adjustmentFactor)
            this.tanks[index].level = Math.min(Math.max(adjustedLevel, 0), 100)
          }
        if (data.temperature !== undefined) {
          if (this.tanks[index]) {
            this.tanks[index].temperature = data.temperature
          }
        }
        if (data.weight !== undefined) {
          if (this.tanks[index]) {
            this.tanks[index].weight = data.weight
          }
        }
        if (data.status !== undefined) {
          if (this.tanks[index]) {
            this.tanks[index].status = data.status
          }
        }
      }
    },
    
    // 更新调整因子
    updateAdjustmentFactor(index: number, factor: number) {
      if (index >= 0 && index < this.tanks.length) {
        if (this.tanks[index]) {
          this.tanks[index].adjustmentFactor = factor
        }
        // 发布调整因子更新
        this.publishAdjustments()
      }
    },
    
    // 发布所有调整因子
    publishAdjustments() {
      const adjustments = this.tanks.map(tank => ({
        adjustmentFactor: tank.adjustmentFactor
      }))
      
      const message = JSON.stringify({ adjustments })
      this.addLog(`准备发布调整因子到主题: ${this.proxyConfig.publishTopic}`)
      this.publishMessage(message)
    },
    
    // 添加日志
    addLog(message: string) {
      const timestamp = new Date().toLocaleString('zh-CN')
      this.logs.push(`[${timestamp}] ${message}`)
      // 保持日志数量在合理范围内
      if (this.logs.length > 100) {
        this.logs.shift()
      }
    },
    
    // 清除日志
    clearLogs() {
      this.logs = []
    }
  }
})