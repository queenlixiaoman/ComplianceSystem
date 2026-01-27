<template>
  <view class="home-page">
    <!-- 顶部统计区域 -->
    <view class="header-section">
      <view class="header-bg"></view>
      <view class="header-content">
        <view class="user-info">
          <text class="greeting">{{ greeting }}</text>
          <text class="company">{{ companyName }}</text>
        </view>
        
        <view class="stats-cards">
          <view class="stat-card" @click="goToPage('/pages/inspection/list')">
            <text class="stat-number">{{ stats.todayTasks }}</text>
            <text class="stat-label">今日任务</text>
          </view>
          <view class="stat-card" @click="goToPage('/pages/warning/list')">
            <text class="stat-number warning">{{ stats.warnings }}</text>
            <text class="stat-label">风险预警</text>
          </view>
          <view class="stat-card">
            <text class="stat-number success">{{ stats.completed }}</text>
            <text class="stat-label">本月完成</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 快速入口 -->
    <view class="quick-entry">
      <view class="section-title">
        <text class="title">快速入口</text>
      </view>
      <view class="entry-grid">
        <view class="entry-item" v-for="item in quickEntries" :key="item.path" @click="goToPage(item.path)">
          <view class="entry-icon" :style="{ background: item.bgColor }">
            <text>{{ item.icon }}</text>
          </view>
          <text class="entry-name">{{ item.name }}</text>
        </view>
      </view>
    </view>
    
    <!-- 今日待办 -->
    <view class="today-tasks">
      <view class="section-title">
        <text class="title">今日待办</text>
        <text class="more" @click="goToPage('/pages/inspection/list')">查看全部 →</text>
      </view>
      
      <view class="task-list" v-if="todayTasks.length">
        <TaskCard 
          v-for="task in todayTasks" 
          :key="task.id" 
          :task="task"
          @click="goToTaskDetail"
        />
      </view>
      
      <view class="empty-state" v-else>
        <text class="empty-icon">✅</text>
        <text class="empty-text">今日任务已全部完成</text>
      </view>
    </view>
    
    <!-- 预警提醒 -->
    <view class="warning-section" v-if="warnings.length">
      <view class="section-title">
        <text class="title">预警提醒</text>
        <text class="more" @click="goToPage('/pages/warning/list')">查看全部 →</text>
      </view>
      
      <view class="warning-list">
        <view class="warning-item" v-for="warn in warnings" :key="warn.id" @click="goToWarningDetail(warn)">
          <view class="warn-icon" :class="`level-${warn.level}`">
            <text>{{ getWarningIcon(warn.type) }}</text>
          </view>
          <view class="warn-content">
            <text class="warn-title">{{ warn.title }}</text>
            <text class="warn-time">{{ warn.createTime }}</text>
          </view>
          <view class="warn-arrow">→</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import TaskCard from '@/components/TaskCard.vue'
import { getTaskList, TASK_STATUS } from '@/api/inspection'
import { getWarningList, WARNING_TYPES, getWarningStats } from '@/api/warning'
import { getUserInfo } from '@/api/user'
import { isLoggedIn } from '@/api/auth'

// 加载状态
const loading = ref(true)
const error = ref(null)

// 用户信息
const userInfo = ref({
  name: '用户',
  company: '合规检查台账'
})

// 统计数据
const stats = ref({
  todayTasks: 0,
  warnings: 0,
  completed: 0
})

// 今日任务
const todayTasks = ref([])

// 预警列表
const warnings = ref([])

// 问候语
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return '早上好 👋'
  if (hour < 18) return '下午好 ☀️'
  return '晚上好 🌙'
})

// 公司名称（处理各种数据格式）
const companyName = computed(() => {
  const info = userInfo.value
  if (!info) return '合规检查台账'
  // 如果是字符串直接返回
  if (typeof info.company === 'string') return info.company
  // 如果 company 是对象，取 name
  if (info.company && info.company.name) return info.company.name
  // 如果有 companyName 字段
  if (info.companyName) return info.companyName
  return '合规检查台账'
})

// 原始快速入口配置
const allQuickEntries = [
  { name: '开始巡检', icon: '📋', path: '/pages/inspection/list', bgColor: 'linear-gradient(135deg, #667eea, #764ba2)', perm: 'task:execute' },
  { name: '台账查看', icon: '📚', path: '/pages/records/list', bgColor: 'linear-gradient(135deg, #f093fb, #f5576c)', perm: 'record:view' },
  { name: '导出PDF', icon: '📄', path: '/pages/records/export', bgColor: 'linear-gradient(135deg, #4facfe, #00f2fe)', perm: 'record:export' },
  { name: '预警处理', icon: '⚠️', path: '/pages/warning/list', bgColor: 'linear-gradient(135deg, #fa709a, #fee140)', perm: 'warning:handle' },
  { name: '模板管理', icon: '🏪', path: '/pages/admin/templates', bgColor: 'linear-gradient(135deg, #fccb90, #d57eeb)', perm: 'template:view' },
  { name: '任务配置', icon: '⚙️', path: '/pages/admin/tasks', bgColor: 'linear-gradient(135deg, #a8edea, #fed6e3)', perm: 'task:manage' },
  { name: '数据看板', icon: '📊', path: '/pages/admin/dashboard', bgColor: 'linear-gradient(135deg, #d299c2, #fef9d7)', perm: 'dashboard:view' },
  { name: '人员管理', icon: '👥', path: '/pages/admin/users', bgColor: 'linear-gradient(135deg, #89f7fe, #66a6ff)', perm: 'user:view' }
]

// 根据权限过滤后的入口
// 根据权限过滤后的入口
const quickEntries = computed(() => {
  const user = userInfo.value
  return allQuickEntries.filter(item => {
    if (!item.perm) return true
    if (!user || !user.role) return false
    
    // 超级管理员/企业管理员 拥有所有权限
    if (user.role === 'super_admin' || user.role === 'company_admin') return true
    
    // 店长权限：除了企业级管理（模板、看板、人员），其他都可见
    if (user.role === 'store_manager') {
      const managerPerms = ['task:execute', 'record:view', 'record:export', 'warning:handle', 'task:manage']
      return managerPerms.includes(item.perm)
    }
    
    // 巡检员权限：仅巡检执行与结果查看
    if (user.role === 'inspector') {
      const inspectorPerms = ['task:execute', 'record:view']
      return inspectorPerms.includes(item.perm)
    }

    return false
  })
})

// 获取预警图标
const getWarningIcon = (type) => {
  return WARNING_TYPES[type]?.icon || '⚠️'
}

// 页面跳转
const goToPage = (path) => {
  const tabBarPages = [
    '/pages/index/index',
    '/pages/inspection/list',
    '/pages/records/list',
    '/pages/profile/index'
  ]
  
  // 处理路径（去掉开头的斜杠或补上）
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  
  if (tabBarPages.includes(normalizedPath.split('?')[0])) {
    uni.switchTab({ url: normalizedPath })
  } else {
    uni.navigateTo({ url: normalizedPath })
  }
}

// 跳转到任务详情
const goToTaskDetail = (task) => {
  uni.navigateTo({ url: `/pages/inspection/detail?id=${task.id}` })
}

// 跳转到预警详情
const goToWarningDetail = (warn) => {
  uni.navigateTo({ url: `/pages/warning/detail?id=${warn.id}` })
}

// 加载首页数据
const loadData = async () => {
  loading.value = true
  error.value = null
  
  try {
    // 如果已登录，获取真实数据
    if (isLoggedIn()) {
      // 并行请求
      const [user, tasksRes, warningStatsRes, warningsRes] = await Promise.all([
        getUserInfo().catch(() => null),
        getTaskList({ status: 'pending', pageSize: 5 }).catch(() => ({ list: [] })),
        getWarningStats().catch(() => ({ pending: 0 })),
        getWarningList({ status: 'pending', pageSize: 3 }).catch(() => ({ list: [] }))
      ])
      
      if (user) {
        userInfo.value = user
        uni.setStorageSync('user_info', user) // 同步到持久存储，供权限工具使用
      }
      
      todayTasks.value = tasksRes.list || []
      stats.value.todayTasks = todayTasks.value.length
      stats.value.warnings = warningStatsRes.pending || 0
      warnings.value = warningsRes.list || []
    } else {
      // 未登录，显示默认数据
      stats.value = { todayTasks: 0, warnings: 0, completed: 0 }
      todayTasks.value = []
      warnings.value = []
    }
  } catch (e) {
    console.error('加载首页数据失败:', e)
    error.value = e.message || '加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  console.log('首页加载完成')
  loadData()
})
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

// 顶部区域
.header-section {
  position: relative;
  padding-bottom: 8rpx;
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 320rpx;
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  border-radius: 0 0 40rpx 40rpx;
}

.header-content {
  position: relative;
  z-index: 1;
  padding: 40rpx 30rpx 0;
}

.user-info {
  color: #fff;
  margin-bottom: 30rpx;
}

.greeting {
  font-size: 40rpx;
  font-weight: 700;
  display: block;
  margin-bottom: 8rpx;
}

.company {
  font-size: 26rpx;
  opacity: 0.9;
}

.stats-cards {
  display: flex;
  gap: 20rpx;
}

.stat-card {
  flex: 1;
  background: #fff;
  padding: 24rpx;
  border-radius: 16rpx;
  text-align: center;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
  
  &:active {
    transform: scale(0.98);
  }
}

.stat-number {
  font-size: 44rpx;
  font-weight: 700;
  color: #2979ff;
  display: block;
  
  &.warning {
    color: #fa3534;
  }
  
  &.success {
    color: #19be6b;
  }
}

.stat-label {
  font-size: 24rpx;
  color: #909399;
  margin-top: 4rpx;
}

// 快速入口
.quick-entry {
  padding: 0 30rpx;
  margin-top: 8rpx;
}

.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  
  .title {
    font-size: 32rpx;
    font-weight: 600;
    color: #303133;
  }
  
  .more {
    font-size: 26rpx;
    color: #2979ff;
  }
}

.entry-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  background: #fff;
  padding: 24rpx;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.entry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  
  &:active {
    opacity: 0.7;
  }
}

.entry-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  margin-bottom: 12rpx;
}

.entry-name {
  font-size: 24rpx;
  color: #606266;
  text-align: center;
}

// 今日待办
.today-tasks {
  padding: 30rpx;
}

.task-list {
  margin-top: 10rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0;
  background: #fff;
  border-radius: 16rpx;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 16rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #909399;
}

// 预警区域
.warning-section {
  padding: 0 30rpx;
}

.warning-list {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.warning-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    background: #f5f5f5;
  }
}

.warn-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  margin-right: 20rpx;
  
  &.level-1 {
    background: rgba(144, 147, 153, 0.1);
  }
  
  &.level-2 {
    background: rgba(255, 153, 0, 0.1);
  }
  
  &.level-3 {
    background: rgba(250, 53, 52, 0.1);
  }
}

.warn-content {
  flex: 1;
}

.warn-title {
  font-size: 28rpx;
  color: #303133;
  display: block;
  margin-bottom: 4rpx;
}

.warn-time {
  font-size: 24rpx;
  color: #909399;
}

.warn-arrow {
  color: #c0c4cc;
  font-size: 28rpx;
}
</style>
