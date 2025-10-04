<script setup lang="ts">
import {
  Menu,
  Setting,
  PieChart,
  Connection
} from '@element-plus/icons-vue'
import { onMounted } from 'vue'



// 导航菜单
const menuItems = [
  {
    path: '/',
    name: 'dashboard',
    label: '仪表盘',
    icon: Menu
  },
  {
    path: '/chart-analysis',
    name: 'chartAnalysis',
    label: '图表分析',
    icon: PieChart
  },
  {
    path: '/settings',
    name: 'settings',
    label: '系统设置',
    icon: Setting
  }
]

// 组件挂载时自动连接MQTT（可选）
onMounted(() => {
  // 可以在这里添加自动连接逻辑
})
</script>

<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <header class="app-header">
      <div class="header-left">
        <div class="logo">
          <Connection class="logo-icon" />
          <span>沥青罐监控系统</span>
        </div>
      </div>
      
      <div class="header-right">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item v-for="item in menuItems" :key="item.path" :to="item.path">
            {{ item.label }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    </header>
    
    <!-- 主要内容区域 -->
    <main class="app-main">
      <!-- 侧边栏导航 -->
      <aside class="sidebar">
        <nav class="sidebar-nav">
          <el-menu 
            default-active="dashboard" 
            class="el-menu-vertical-demo"
            router
          >
            <el-menu-item 
              v-for="item in menuItems" 
              :key="item.path" 
              :index="item.path"
            >
              <template #title>
                <span><item.icon class="menu-icon" /></span>
                <span>{{ item.label }}</span>
              </template>
            </el-menu-item>
          </el-menu>
        </nav>
      </aside>
      
      <!-- 内容区域 -->
      <div class="content-wrapper">
        <router-view />
      </div>
    </main>
    
    <!-- 页脚 -->
    <footer class="app-footer">
      <p>© 2024 沥青罐监控系统 - Vue 3 + Element Plus</p>
    </footer>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f0f2f5;
}

.app-header {
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
  flex-shrink: 0;
}

.header-left .logo {
  display: flex;
  align-items: center;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.logo-icon {
  font-size: 24px;
  margin-right: 8px;
  color: #409eff;
}

.header-right {
  display: flex;
  align-items: center;
}

.app-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 200px;
  background-color: #fff;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
  overflow-y: auto;
}

.sidebar-nav {
  padding: 20px 0;
}

.menu-icon {
  margin-right: 10px;
  font-size: 16px;
}

.content-wrapper {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.app-footer {
  background-color: #fff;
  box-shadow: 0 -2px 4px rgba(0, 0, 0, 0.1);
  padding: 10px 20px;
  text-align: center;
  color: #909399;
  font-size: 14px;
  flex-shrink: 0;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .app-main {
    flex-direction: column;
  }
  
  .sidebar {
    width: 100%;
    height: auto;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .sidebar-nav {
    padding: 10px 0;
  }
  
  .el-menu-vertical-demo {
    display: flex;
    flex-wrap: wrap;
  }
  
  .el-menu-item {
    flex: 1;
    min-width: 100px;
  }
  
  .header-right {
    display: none;
  }
}
</style>
