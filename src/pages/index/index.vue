<template>
  <view class="home-page">
    <!-- 顶部统计区域 -->
    <view class="header-section">
      <view class="header-bg"></view>
      <view class="header-content">
        <view class="user-info">
          <text class="greeting">{{ greeting }}</text>
          <text class="company">{{ userInfo.company }}</text>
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
import { mockTodayTasks, TASK_TYPES } from '@/api/inspection'
import { mockWarnings, WARNING_TYPES, mockWarningStats } from '@/api/warning'
import { mockCurrentUser } from '@/api/user'

// 用户信息
const userInfo = ref(mockCurrentUser)

// 统计数据
const stats = ref({
  todayTasks: 3,
  warnings: mockWarningStats.unhandled,
  completed: 45
})

// 今日任务
const todayTasks = ref(mockTodayTasks.filter(t => t.status !== 1))

// 预警列表
const warnings = ref(mockWarnings.filter(w => w.status === 0).slice(0, 3))

// 问候语
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return '早上好 👋'
  if (hour < 18) return '下午好 ☀️'
  return '晚上好 🌙'
})

// 快速入口
const quickEntries = [
  { name: '开始巡检', icon: '📋', path: '/pages/inspection/list', bgColor: 'linear-gradient(135deg, #667eea, #764ba2)' },
  { name: '台账查看', icon: '📚', path: '/pages/records/list', bgColor: 'linear-gradient(135deg, #f093fb, #f5576c)' },
  { name: '导出PDF', icon: '📄', path: '/pages/records/export', bgColor: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
  { name: '预警处理', icon: '⚠️', path: '/pages/warning/list', bgColor: 'linear-gradient(135deg, #fa709a, #fee140)' },
  { name: '任务配置', icon: '⚙️', path: '/pages/admin/tasks', bgColor: 'linear-gradient(135deg, #a8edea, #fed6e3)' },
  { name: '数据看板', icon: '📊', path: '/pages/admin/dashboard', bgColor: 'linear-gradient(135deg, #d299c2, #fef9d7)' },
  { name: '人员管理', icon: '👥', path: '/pages/admin/users', bgColor: 'linear-gradient(135deg, #89f7fe, #66a6ff)' },
  { name: '历史记录', icon: '🕐', path: '/pages/inspection/history', bgColor: 'linear-gradient(135deg, #fddb92, #d1fdff)' }
]

// 获取预警图标
const getWarningIcon = (type) => {
  const typeInfo = WARNING_TYPES.find(t => t.id === type)
  return typeInfo?.icon || '⚠️'
}

// 页面跳转
const goToPage = (path) => {
  uni.navigateTo({ url: path })
}

// 跳转到任务详情
const goToTaskDetail = (task) => {
  uni.navigateTo({ url: `/pages/inspection/detail?id=${task.id}` })
}

// 跳转到预警详情
const goToWarningDetail = (warn) => {
  uni.navigateTo({ url: `/pages/warning/detail?id=${warn.id}` })
}

onMounted(() => {
  console.log('首页加载完成')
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
  padding-bottom: 60rpx;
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
  padding: 40rpx 30rpx;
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
  margin-top: 20rpx;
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
