<template>
  <view class="admin-page">
    <!-- 头部 -->
    <view class="admin-header">
      <text class="header-title">管理后台</text>
      <text class="header-desc">企业配置与人员管理</text>
    </view>
    
    <!-- 管理菜单 -->
    <view class="menu-section">
      <view class="menu-card" @click="goToPage('stores')">
        <view class="menu-icon" style="background: linear-gradient(135deg, #667eea, #764ba2)">🏪</view>
        <view class="menu-content">
          <text class="menu-title">门店管理</text>
          <text class="menu-desc">添加、编辑门店信息</text>
        </view>
        <text class="menu-arrow">→</text>
      </view>
      
      <view class="menu-card" @click="goToPage('templates')">
        <view class="menu-icon" style="background: linear-gradient(135deg, #f093fb, #f5576c)">📋</view>
        <view class="menu-content">
          <text class="menu-title">模板管理</text>
          <text class="menu-desc">创建、编辑检查模板</text>
        </view>
        <text class="menu-arrow">→</text>
      </view>
      
      <view class="menu-card" @click="goToPage('users')">
        <view class="menu-icon" style="background: linear-gradient(135deg, #4facfe, #00f2fe)">👥</view>
        <view class="menu-content">
          <text class="menu-title">人员管理</text>
          <text class="menu-desc">添加巡检员、分配权限</text>
        </view>
        <text class="menu-arrow">→</text>
      </view>
      
      <view class="menu-card" @click="goToPage('tasks')">
        <view class="menu-icon" style="background: linear-gradient(135deg, #43e97b, #38f9d7)">📅</view>
        <view class="menu-content">
          <text class="menu-title">任务配置</text>
          <text class="menu-desc">设置巡检周期与计划</text>
        </view>
        <text class="menu-arrow">→</text>
      </view>
    </view>
    
    <!-- 快速统计 -->
    <view class="stats-section">
      <view class="section-title">数据概览</view>
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-value">{{ stats.stores }}</text>
          <text class="stat-label">门店数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ stats.templates }}</text>
          <text class="stat-label">模板数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ stats.users }}</text>
          <text class="stat-label">员工数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ stats.tasks }}</text>
          <text class="stat-label">任务数</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { get } from '@/api/request'

const stats = ref({
  stores: 0,
  templates: 0,
  users: 0,
  tasks: 0
})

// 加载统计数据
const loadStats = async () => {
  try {
    // 这里可以调用真实 API
    stats.value = { stores: 3, templates: 5, users: 8, tasks: 12 }
  } catch (e) {
    console.error('加载统计失败:', e)
  }
}

const goToPage = (page) => {
  uni.navigateTo({
    url: `/pages/admin/${page}`
  })
}

onMounted(() => {
  loadStats()
})
</script>

<style lang="scss" scoped>
.admin-page {
  min-height: 100vh;
  background: #f5f7fa;
}

.admin-header {
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  padding: 60rpx 30rpx 40rpx;
  color: #fff;
  
  .header-title {
    display: block;
    font-size: 44rpx;
    font-weight: 700;
    margin-bottom: 8rpx;
  }
  
  .header-desc {
    font-size: 28rpx;
    opacity: 0.9;
  }
}

.menu-section {
  padding: 20rpx;
  margin-top: -20rpx;
}

.menu-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
  
  &:active {
    background: #fafafa;
  }
}

.menu-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  margin-right: 20rpx;
}

.menu-content {
  flex: 1;
}

.menu-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4rpx;
}

.menu-desc {
  font-size: 24rpx;
  color: #909399;
}

.menu-arrow {
  font-size: 28rpx;
  color: #c0c4cc;
}

.stats-section {
  padding: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
}

.stat-item {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx 16rpx;
  text-align: center;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.stat-value {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #2979ff;
}

.stat-label {
  font-size: 22rpx;
  color: #909399;
  margin-top: 4rpx;
}
</style>
