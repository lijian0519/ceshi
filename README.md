# 坦克监控系统 (tank_monitor_vue)

一个基于 Vue 3 + TypeScript + Vite 构建的现代化坦克监控系统，用于实时监控和管理多个坦克的状态数据。

## 技术栈

- **框架**: Vue 3
- **语言**: TypeScript
- **构建工具**: Vite
- **UI 组件库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router
- **图表**: ECharts
- **通信**: MQTT (通过 WebSocket 代理)

## 功能特性

### 📊 实时监控
- 11个坦克的实时数据展示
- 液位、温度、重量等关键指标监控
- 状态异常告警

### 📈 数据分析
- 历史数据图表展示
- 多维度数据分析
- 趋势预测

### ⚙️ 系统配置
- MQTT 连接配置
- 代理服务器设置
- 罐数据调整因子配置

### 🔄 实时通信
- WebSocket 连接管理
- MQTT 消息订阅与发布
- 模拟数据生成（离线模式）

### 📱 响应式设计
- 适配不同屏幕尺寸
- 现代化 UI 设计
- 流畅的用户体验

## 快速开始

### 1. 直接运行（推荐）

双击 `start.bat` 脚本，根据提示操作即可启动项目。

### 2. 手动运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

### 访问地址

开发环境：http://localhost:5173

## 项目结构

```
tank_monitor_vue/
├── public/              # 静态资源
├── src/
│   ├── assets/          # 项目资源
│   ├── components/      # Vue 组件
│   ├── router/          # 路由配置
│   ├── stores/          # Pinia 状态管理
│   ├── views/           # 页面视图
│   ├── App.vue          # 根组件
│   ├── main.ts          # 入口文件
│   └── style.css        # 全局样式
├── index.html           # HTML 模板
├── package.json         # 项目配置
├── vite.config.ts       # Vite 配置
├── tsconfig.json        # TypeScript 配置
├── start.bat            # 启动脚本
└── README.md            # 项目说明
```

## 配置说明

### MQTT 代理配置

在 `src/stores/tankStore.ts` 中修改以下配置：

```typescript
proxyConfig: {
  url: 'ws://localhost:8080/mqtt',        // WebSocket 代理地址
  username: 'lijian0630',                 // 用户名
  password: 'wanlxs0824',                 // 密码
  publishTopic: 'tanks/adjustments',      // 发布主题
  subscribeTopic: 'tanks/data'            // 订阅主题
}
```

### 开发环境配置

在 `vite.config.ts` 中可修改开发服务器配置：

```typescript
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,       // 端口号
    host: true        // 允许外部访问
  }
})
```

## 开发指南

### 组件开发

1. 在 `src/components/` 目录下创建组件
2. 使用 TypeScript 编写组件
3. 遵循 Vue 3 Composition API 规范

### 状态管理

1. 在 `src/stores/` 目录下创建状态管理文件
2. 使用 Pinia 的 `defineStore` 定义状态
3. 遵循单一职责原则

### 路由配置

在 `src/router/index.ts` 中添加路由配置：

```typescript
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 添加新路由
  ]
})
```

## 构建部署

### 构建生产版本

```bash
npm run build
```

构建产物将生成在 `dist/` 目录下。

### 部署方式

1. **静态部署**: 将 `dist/` 目录部署到任何静态文件服务器
2. **容器部署**: 使用 Nginx 或 Apache 容器部署
3. **云服务部署**: 可部署到 Vercel、Netlify、GitHub Pages 等

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题，请联系项目维护者。

