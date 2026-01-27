<template>
  <view class="warning-page">
    <!-- 统计卡片 -->
    <view class="stats-row">
      <view class="stat-card" @click="filterByLevel(null)">
        <text class="stat-value danger">{{ stats.unhandled }}</text>
        <text class="stat-label">待处理</text>
      </view>
      <view class="stat-card" @click="filterByLevel(3)">
        <text class="stat-value high">{{ stats.highLevel }}</text>
        <text class="stat-label">高风险</text>
      </view>
      <view class="stat-card">
        <text class="stat-value new">{{ stats.todayNew }}</text>
        <text class="stat-label">今日新增</text>
      </view>
    </view>
    
    <!-- 筛选标签 -->
    <view class="filter-tabs">
      <view 
        class="tab-item" 
        :class="{ active: activeStatus === null }"
        @click="setActiveStatus(null)"
      >
        全部
      </view>
      <view 
        class="tab-item" 
        :class="{ active: activeStatus === 0 }"
        @click="setActiveStatus(0)"
      >
        待处理
      </view>
      <view 
        class="tab-item" 
        :class="{ active: activeStatus === 1 }"
        @click="setActiveStatus(1)"
      >
        已处理
      </view>
    </view>
    
    <!-- 预警列表 -->
    <view class="warning-list">
      <view 
        class="warning-card" 
        v-for="warn in filteredWarnings" 
        :key="warn.id"
        @click="goToDetail(warn)"
      >
        <view class="card-left" :class="`level-${warn.level}`">
          <text class="warn-icon">{{ getTypeIcon(warn.type) }}</text>
          <text class="level-text">{{ warn.levelName }}险</text>
        </view>
        
        <view class="card-content">
          <view class="card-header">
            <text class="warn-type">{{ warn.typeName }}</text>
            <view class="status-tag" :class="warn.status === 0 ? 'pending' : 'done'">
              {{ warn.status === 0 ? '待处理' : '已处理' }}
            </view>
          </view>
          
          <text class="warn-title">{{ warn.title }}</text>
          <text class="warn-desc">{{ warn.content }}</text>
          
          <view class="card-footer">
            <text class="warn-time">{{ warn.createTime }}</text>
            <text class="related-task" v-if="warn.relatedTask">
              关联: {{ warn.relatedTask.title }}
            </text>
          </view>
        </view>
        
        <view class="card-arrow">
          <text>→</text>
        </view>
      </view>
      
      <view class="empty-state" v-if="!filteredWarnings.length">
        <text class="empty-icon">✅</text>
        <text class="empty-text">暂无预警信息</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getWarningList, getWarningStats, WARNING_TYPES } from '@/api/warning'

const stats = ref({
  unhandled: 0,
  highLevel: 0,
  todayNew: 0
})
const activeStatus = ref(null)
const activeLevel = ref(null)
const loading = ref(true)

const warnings = ref([])

// 加载预警数据
const loadWarnings = async () => {
  loading.value = true
  try {
    const [listData, statsData] = await Promise.all([
      getWarningList({ status: activeStatus.value }),
      getWarningStats()
    ])
    
    warnings.value = listData.list || listData || []
    stats.value = statsData || { unhandled: 0, highLevel: 0, todayNew: 0 }
  } catch (e) {
    console.error('加载预警失败:', e)
    // 使用默认数据
    warnings.value = [
      {
        id: 1,
        type: 'task_overdue',
        typeName: '任务逾期',
        level: 3,
        levelName: '高风',
        title: '消防检查任务逾期未完成',
        content: '任务"日常消防检查"已逾期2天未完成，请尽快处理',
        status: 0,
        createTime: '2026-01-27 09:00',
        relatedTask: { title: '日常消防检查' }
      }
    ]
    stats.value = { unhandled: 1, highLevel: 1, todayNew: 1 }
  } finally {
    loading.value = false
  }
}

const filteredWarnings = computed(() => {
  return warnings.value.filter(warn => {
    if (activeStatus.value !== null && warn.status !== activeStatus.value) {
      return false
    }
    if (activeLevel.value !== null && warn.level !== activeLevel.value) {
      return false
    }
    return true
  })
})

const getTypeIcon = (type) => {
  const typeInfo = WARNING_TYPES[type]
  return typeInfo?.icon || '⚠️'
}

const setActiveStatus = (status) => {
  activeStatus.value = status
  loadWarnings()
}

const filterByLevel = (level) => {
  activeLevel.value = level
}

const goToDetail = (warn) => {
  uni.navigateTo({
    url: `/pages/warning/detail?id=${warn.id}`
  })
}

onMounted(() => {
  loadWarnings()
})
</script>

<style lang="scss" scoped>
.warning-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.stats-row {
  display: flex;
  padding: 20rpx;
  gap: 16rpx;
}

.stat-card {
  flex: 1;
  background: #fff;
  padding: 24rpx;
  border-radius: 12rpx;
  text-align: center;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  
  &:active {
    background: #fafafa;
  }
}

.stat-value {
  font-size: 44rpx;
  font-weight: 700;
  display: block;
  
  &.danger {
    color: #fa3534;
  }
  
  &.high {
    color: #ff9900;
  }
  
  &.new {
    color: #2979ff;
  }
}

.stat-label {
  font-size: 24rpx;
  color: #909399;
  margin-top: 4rpx;
}

.filter-tabs {
  display: flex;
  background: #fff;
  padding: 16rpx 20rpx;
  gap: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.tab-item {
  padding: 12rpx 0;
  font-size: 28rpx;
  color: #909399;
  position: relative;
  
  &.active {
    color: #2979ff;
    font-weight: 600;
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 4rpx;
      background: #2979ff;
      border-radius: 2rpx;
    }
  }
}

.warning-list {
  padding: 20rpx;
}

.warning-card {
  display: flex;
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  
  &:active {
    background: #fafafa;
  }
}

.card-left {
  width: 100rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20rpx 0;
  
  &.level-1 {
    background: linear-gradient(180deg, #bfbfbf, #909399);
  }
  
  &.level-2 {
    background: linear-gradient(180deg, #ffb74d, #ff9900);
  }
  
  &.level-3 {
    background: linear-gradient(180deg, #ff6b6b, #fa3534);
  }
}

.warn-icon {
  font-size: 32rpx;
  margin-bottom: 8rpx;
}

.level-text {
  font-size: 20rpx;
  color: #fff;
  font-weight: 600;
}

.card-content {
  flex: 1;
  padding: 20rpx;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}

.warn-type {
  font-size: 24rpx;
  color: #909399;
}

.status-tag {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  
  &.pending {
    background: #fef0f0;
    color: #fa3534;
  }
  
  &.done {
    background: #e8f8ef;
    color: #19be6b;
  }
}

.warn-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #303133;
  display: block;
  margin-bottom: 8rpx;
}

.warn-desc {
  font-size: 24rpx;
  color: #909399;
  display: block;
  margin-bottom: 12rpx;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.warn-time {
  font-size: 22rpx;
  color: #c0c4cc;
}

.related-task {
  font-size: 22rpx;
  color: #2979ff;
}

.card-arrow {
  display: flex;
  align-items: center;
  padding-right: 16rpx;
  color: #c0c4cc;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #909399;
}
</style>
