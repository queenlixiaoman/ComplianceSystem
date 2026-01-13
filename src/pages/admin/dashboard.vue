<template>
  <view class="dashboard-page">
    <!-- 概览卡片 -->
    <view class="overview-section">
      <view class="overview-card">
        <view class="card-row">
          <view class="card-item">
            <text class="item-value">{{ stats.totalTasks }}</text>
            <text class="item-label">总任务数</text>
          </view>
          <view class="card-item">
            <text class="item-value success">{{ stats.completedToday }}</text>
            <text class="item-label">今日完成</text>
          </view>
          <view class="card-item">
            <text class="item-value warning">{{ stats.pendingToday }}</text>
            <text class="item-label">待完成</text>
          </view>
          <view class="card-item">
            <text class="item-value danger">{{ stats.overdueCount }}</text>
            <text class="item-label">逾期任务</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 合格率 -->
    <view class="rate-section">
      <view class="section-title">合格率统计</view>
      <view class="rate-cards">
        <view class="rate-card" v-for="item in rateData" :key="item.type">
          <view class="rate-header">
            <text class="rate-icon">{{ item.icon }}</text>
            <text class="rate-name">{{ item.name }}</text>
          </view>
          <view class="rate-body">
            <view class="rate-circle">
              <text class="rate-value">{{ item.rate }}%</text>
            </view>
          </view>
          <view class="rate-footer">
            <text>本月 {{ item.count }} 次检查</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 近期趋势 -->
    <view class="trend-section">
      <view class="section-title">近7日巡检趋势</view>
      <view class="trend-chart">
        <view class="chart-bars">
          <view 
            class="bar-item" 
            v-for="(item, index) in trendData" 
            :key="index"
          >
            <view class="bar-container">
              <view class="bar-fill" :style="{ height: (item.count / maxCount * 100) + '%' }"></view>
            </view>
            <text class="bar-label">{{ item.day }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 预警统计 -->
    <view class="warning-section">
      <view class="section-title">预警统计</view>
      <view class="warning-stats">
        <view class="warning-item">
          <view class="warning-icon level-high">⏰</view>
          <view class="warning-info">
            <text class="warning-name">逾期未检</text>
            <text class="warning-count">{{ warningStats.overdue }} 条</text>
          </view>
        </view>
        <view class="warning-item">
          <view class="warning-icon level-medium">📷</view>
          <view class="warning-info">
            <text class="warning-name">重复图片</text>
            <text class="warning-count">{{ warningStats.duplicatePhoto }} 条</text>
          </view>
        </view>
        <view class="warning-item">
          <view class="warning-icon level-low">⚠️</view>
          <view class="warning-info">
            <text class="warning-name">异常数据</text>
            <text class="warning-count">{{ warningStats.abnormal }} 条</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 人员统计 -->
    <view class="staff-section">
      <view class="section-title">人员巡检排名</view>
      <view class="staff-list">
        <view class="staff-item" v-for="(staff, index) in staffRank" :key="staff.id">
          <view class="rank-badge" :class="{ top: index < 3 }">{{ index + 1 }}</view>
          <view class="staff-avatar">{{ staff.name.charAt(0) }}</view>
          <view class="staff-info">
            <text class="staff-name">{{ staff.name }}</text>
            <text class="staff-count">本月完成 {{ staff.count }} 次</text>
          </view>
          <view class="staff-progress">
            <view class="progress-bar">
              <view class="progress-fill" :style="{ width: (staff.count / maxStaffCount * 100) + '%' }"></view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'

const stats = ref({
  totalTasks: 156,
  completedToday: 12,
  pendingToday: 3,
  overdueCount: 2
})

const rateData = ref([
  { type: 1, name: '消防安全', icon: '🔥', rate: 98, count: 45 },
  { type: 2, name: '食品安全', icon: '🍽️', rate: 95, count: 62 },
  { type: 3, name: '设备检查', icon: '⚙️', rate: 92, count: 28 },
  { type: 4, name: '环境卫生', icon: '🧹', rate: 100, count: 21 }
])

const trendData = ref([
  { day: '周一', count: 15 },
  { day: '周二', count: 18 },
  { day: '周三', count: 12 },
  { day: '周四', count: 20 },
  { day: '周五', count: 16 },
  { day: '周六', count: 8 },
  { day: '周日', count: 5 }
])

const maxCount = computed(() => {
  return Math.max(...trendData.value.map(d => d.count))
})

const warningStats = ref({
  overdue: 3,
  duplicatePhoto: 1,
  abnormal: 2
})

const staffRank = ref([
  { id: 1, name: '张三', count: 45 },
  { id: 2, name: '李四', count: 38 },
  { id: 3, name: '王五', count: 32 },
  { id: 4, name: '赵六', count: 28 },
  { id: 5, name: '孙七', count: 22 }
])

const maxStaffCount = computed(() => {
  return Math.max(...staffRank.value.map(s => s.count))
})
</script>

<style lang="scss" scoped>
.dashboard-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.overview-section {
  padding: 20rpx;
}

.overview-card {
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  border-radius: 16rpx;
  padding: 30rpx;
  color: #fff;
}

.card-row {
  display: flex;
}

.card-item {
  flex: 1;
  text-align: center;
}

.item-value {
  font-size: 44rpx;
  font-weight: 700;
  display: block;
  
  &.success {
    color: #90EE90;
  }
  
  &.warning {
    color: #FFD700;
  }
  
  &.danger {
    color: #FF6B6B;
  }
}

.item-label {
  font-size: 24rpx;
  opacity: 0.9;
  margin-top: 4rpx;
}

.rate-section,
.trend-section,
.warning-section,
.staff-section {
  padding: 0 20rpx 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16rpx;
}

.rate-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}

.rate-card {
  background: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.rate-header {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.rate-icon {
  font-size: 28rpx;
  margin-right: 8rpx;
}

.rate-name {
  font-size: 26rpx;
  color: #606266;
}

.rate-body {
  display: flex;
  justify-content: center;
  margin-bottom: 12rpx;
}

.rate-circle {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  border: 8rpx solid #19be6b;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rate-value {
  font-size: 28rpx;
  font-weight: 700;
  color: #19be6b;
}

.rate-footer {
  text-align: center;
  font-size: 22rpx;
  color: #909399;
}

.trend-chart {
  background: #fff;
  border-radius: 12rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  height: 200rpx;
}

.bar-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.bar-container {
  width: 40rpx;
  height: 160rpx;
  background: #f0f0f0;
  border-radius: 20rpx;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}

.bar-fill {
  width: 100%;
  background: linear-gradient(180deg, #2979ff, #5c9bff);
  border-radius: 20rpx;
  transition: height 0.3s ease;
}

.bar-label {
  font-size: 20rpx;
  color: #909399;
  margin-top: 8rpx;
}

.warning-stats {
  background: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.warning-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
}

.warning-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  margin-right: 16rpx;
  
  &.level-high {
    background: rgba(250, 53, 52, 0.1);
  }
  
  &.level-medium {
    background: rgba(255, 153, 0, 0.1);
  }
  
  &.level-low {
    background: rgba(144, 147, 153, 0.1);
  }
}

.warning-info {
  flex: 1;
}

.warning-name {
  font-size: 28rpx;
  color: #303133;
  display: block;
}

.warning-count {
  font-size: 24rpx;
  color: #909399;
}

.staff-list {
  background: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.staff-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
}

.rank-badge {
  width: 40rpx;
  height: 40rpx;
  background: #f0f0f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  color: #909399;
  margin-right: 16rpx;
  
  &.top {
    background: linear-gradient(135deg, #FFD700, #FFA500);
    color: #fff;
    font-weight: 600;
  }
}

.staff-avatar {
  width: 60rpx;
  height: 60rpx;
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 26rpx;
  font-weight: 600;
  margin-right: 16rpx;
}

.staff-info {
  flex: 1;
}

.staff-name {
  font-size: 28rpx;
  color: #303133;
  display: block;
}

.staff-count {
  font-size: 22rpx;
  color: #909399;
}

.staff-progress {
  width: 120rpx;
}

.progress-bar {
  height: 12rpx;
  background: #f0f0f0;
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #2979ff, #5c9bff);
  border-radius: 6rpx;
  transition: width 0.3s ease;
}
</style>
