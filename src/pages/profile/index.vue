<template>
  <view class="profile-page">
    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-avatar">
        <text>{{ userInfo.name.charAt(0) }}</text>
      </view>
      <view class="user-info">
        <text class="user-name">{{ userInfo.name }}</text>
        <view class="user-role">
          <text class="role-badge">{{ userInfo.roleName }}</text>
        </view>
        <text class="user-company">{{ userInfo.company }}</text>
      </view>
      <view class="edit-btn" @click="editProfile">
        编辑
      </view>
    </view>
    
    <!-- 统计数据 -->
    <view class="stats-section">
      <view class="stat-item" @click="goToRecords">
        <text class="stat-value">{{ stats.totalInspections }}</text>
        <text class="stat-label">总巡检次数</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ stats.thisMonth }}</text>
        <text class="stat-label">本月巡检</text>
      </view>
      <view class="stat-item">
        <text class="stat-value success">{{ stats.passRate }}%</text>
        <text class="stat-label">合格率</text>
      </view>
    </view>
    
    <!-- 功能菜单 -->
    <view class="menu-section">
      <view class="menu-group">
        <view class="menu-item" @click="goToPage('/pages/profile/records')">
          <view class="menu-icon">📋</view>
          <text class="menu-text">我的巡检记录</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="goToPage('/pages/warning/list')">
          <view class="menu-icon">⚠️</view>
          <text class="menu-text">我的预警处理</text>
          <view class="menu-badge" v-if="pendingWarnings > 0">{{ pendingWarnings }}</view>
          <text class="menu-arrow">→</text>
        </view>
      </view>
      
      <view class="menu-group">
        <view class="menu-item" @click="goToPage('/pages/profile/settings')">
          <view class="menu-icon">⚙️</view>
          <text class="menu-text">设置</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="showHelp">
          <view class="menu-icon">❓</view>
          <text class="menu-text">帮助与反馈</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="showAbout">
          <view class="menu-icon">ℹ️</view>
          <text class="menu-text">关于</text>
          <text class="menu-arrow">→</text>
        </view>
      </view>
      
      <view class="menu-group" v-if="hasPermission('dashboard:view')">
        <view class="menu-item admin" @click="goToPage('/pages/admin/dashboard')">
          <view class="menu-icon">📊</view>
          <text class="menu-text">管理后台</text>
          <text class="menu-arrow">→</text>
        </view>
      </view>
    </view>
    
    <!-- 退出登录 / 登录按钮 -->
    <view class="logout-section">
      <view v-if="loggedIn" class="logout-btn" @click="handleLogout">
        退出登录
      </view>
      <view v-else class="login-btn" @click="goToLogin">
        登录
      </view>
    </view>
    
    <!-- 版本信息 -->
    <view class="version-info">
      <text>合规检查台账 v1.0.0</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getUserInfo, mockCurrentUser } from '@/api/user'
import { isLoggedIn, logout, getCurrentUser } from '@/api/auth'

import { hasPermission } from '@/utils/permission'

// 是否登录
const loggedIn = ref(false)

// 用户信息
const userInfo = ref({
  name: '游客',
  roleName: '未登录',
  company: '请先登录',
  role: ''
})

const stats = ref({
  totalInspections: 0,
  thisMonth: 0,
  passRate: 0
})

const pendingWarnings = ref(0)

// 加载用户数据
const loadUserData = async () => {
  loggedIn.value = isLoggedIn()
  
  if (loggedIn.value) {
    try {
      // 先从缓存读取
      const cachedUser = getCurrentUser()
      if (cachedUser) {
        userInfo.value = {
          name: cachedUser.name || '用户',
          roleName: cachedUser.role === 'company_admin' ? '管理员' : '巡检员',
          company: cachedUser.companyName || '企业用户',
          role: cachedUser.role
        }
      }
      
      // 再从后端刷新
      const user = await getUserInfo()
      if (user) {
        userInfo.value = {
          name: user.name || '用户',
          roleName: user.role === 'company_admin' ? '管理员' : '巡检员',
          company: user.companyName || '企业用户',
          role: user.role
        }
      }
    } catch (err) {
      console.error('获取用户信息失败:', err)
    }
  }
}

const goToPage = (path) => {
  const tabBarPages = [
    '/pages/index/index',
    '/pages/inspection/list',
    '/pages/records/list',
    '/pages/profile/index'
  ]
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  if (tabBarPages.includes(normalizedPath.split('?')[0])) {
    uni.switchTab({ url: normalizedPath })
  } else {
    uni.navigateTo({ url: normalizedPath })
  }
}

const goToRecords = () => {
  uni.navigateTo({ url: '/pages/profile/records' })
}

const goToLogin = () => {
  uni.navigateTo({ url: '/pages/auth/login' })
}

const editProfile = () => {
  uni.showToast({
    title: '编辑功能开发中',
    icon: 'none'
  })
}

const showHelp = () => {
  uni.showModal({
    title: '帮助与反馈',
    content: '如有问题请联系客服：400-xxx-xxxx',
    showCancel: false
  })
}

const showAbout = () => {
  uni.showModal({
    title: '关于',
    content: '合规检查台账 v1.0.0\n\n专业的企业合规检查管理系统，帮助您轻松应对各类监管检查。',
    showCancel: false
  })
}

const handleLogout = () => {
  uni.showModal({
    title: '确认退出',
    content: '确定要退出登录吗？',
    success: async (res) => {
      if (res.confirm) {
        await logout()
        uni.showToast({
          title: '已退出',
          icon: 'success'
        })
        loggedIn.value = false
        userInfo.value = {
          name: '游客',
          roleName: '未登录',
          company: '请先登录',
          role: ''
        }
      }
    }
  })
}

onMounted(() => {
  loadUserData()
})
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.user-card {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  padding: 40rpx 30rpx;
  color: #fff;
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  font-weight: 600;
  margin-right: 24rpx;
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 38rpx;
  font-weight: 700;
  display: block;
  margin-bottom: 8rpx;
}

.user-role {
  margin-bottom: 4rpx;
}

.role-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  padding: 4rpx 16rpx;
  border-radius: 16rpx;
  font-size: 22rpx;
}

.user-company {
  font-size: 24rpx;
  opacity: 0.9;
}

.edit-btn {
  padding: 12rpx 28rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.5);
  border-radius: 24rpx;
  font-size: 26rpx;
  
  &:active {
    background: rgba(255, 255, 255, 0.1);
  }
}

.stats-section {
  display: flex;
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.stat-item {
  flex: 1;
  text-align: center;
  padding: 30rpx 0;
  border-right: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-right: none;
  }
  
  &:active {
    background: #fafafa;
  }
}

.stat-value {
  font-size: 40rpx;
  font-weight: 700;
  color: #2979ff;
  display: block;
  
  &.success {
    color: #19be6b;
  }
}

.stat-label {
  font-size: 24rpx;
  color: #909399;
  margin-top: 4rpx;
}

.menu-section {
  padding: 0 20rpx;
}

.menu-group {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    background: #fafafa;
  }
  
  &.admin {
    background: linear-gradient(135deg, rgba(41, 121, 255, 0.05), rgba(92, 155, 255, 0.05));
  }
}

.menu-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 30rpx;
  color: #303133;
}

.menu-badge {
  background: #fa3534;
  color: #fff;
  font-size: 22rpx;
  min-width: 36rpx;
  height: 36rpx;
  line-height: 36rpx;
  text-align: center;
  border-radius: 18rpx;
  padding: 0 10rpx;
  margin-right: 12rpx;
}

.menu-arrow {
  color: #c0c4cc;
  font-size: 28rpx;
}

.logout-section {
  padding: 40rpx 20rpx;
}

.logout-btn {
  text-align: center;
  padding: 28rpx;
  background: #fff;
  border-radius: 44rpx;
  font-size: 30rpx;
  color: #fa3534;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  
  &:active {
    background: #fafafa;
  }
}

.login-btn {
  text-align: center;
  padding: 28rpx;
  background: linear-gradient(135deg, #4A90E2, #357ABD);
  border-radius: 44rpx;
  font-size: 30rpx;
  color: #fff;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
  
  &:active {
    opacity: 0.9;
  }
}

.version-info {
  text-align: center;
  padding-bottom: 40rpx;
  font-size: 24rpx;
  color: #c0c4cc;
}
</style>
