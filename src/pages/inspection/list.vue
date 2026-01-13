<template>
  <view class="inspection-list">
    <!-- 分类筛选 -->
    <view class="filter-tabs">
      <view 
        class="tab-item" 
        :class="{ active: activeType === 0 }"
        @click="setActiveType(0)"
      >
        <text>全部</text>
      </view>
      <view 
        class="tab-item" 
        v-for="type in taskTypes" 
        :key="type.id"
        :class="{ active: activeType === type.id }"
        @click="setActiveType(type.id)"
      >
        <text>{{ type.icon }} {{ type.name }}</text>
      </view>
    </view>
    
    <!-- 状态筛选 -->
    <view class="status-filter">
      <view 
        class="status-item"
        :class="{ active: activeStatus === null }"
        @click="setActiveStatus(null)"
      >
        全部状态
      </view>
      <view 
        class="status-item"
        :class="{ active: activeStatus === 0 }"
        @click="setActiveStatus(0)"
      >
        待检查
      </view>
      <view 
        class="status-item"
        :class="{ active: activeStatus === 2 }"
        @click="setActiveStatus(2)"
      >
        已逾期
      </view>
      <view 
        class="status-item"
        :class="{ active: activeStatus === 1 }"
        @click="setActiveStatus(1)"
      >
        已完成
      </view>
    </view>
    
    <!-- 任务列表 -->
    <view class="task-container">
      <view v-if="filteredTasks.length">
        <TaskCard 
          v-for="task in filteredTasks" 
          :key="task.id" 
          :task="task"
          @click="goToDetail"
        />
      </view>
      
      <view class="empty-state" v-else>
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无相关任务</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import TaskCard from '@/components/TaskCard.vue'
import { mockTodayTasks, TASK_TYPES } from '@/api/inspection'

const taskTypes = TASK_TYPES
const activeType = ref(0)
const activeStatus = ref(null)

// 模拟更完整的任务列表
const allTasks = ref([
  ...mockTodayTasks,
  {
    id: 4,
    title: '食品留样检查',
    type: 2,
    typeName: '食品安全',
    status: 0,
    deadline: '2026-01-13 20:00',
    checkItems: 4,
    completedItems: 0
  },
  {
    id: 5,
    title: '环境卫生巡检',
    type: 4,
    typeName: '环境卫生',
    status: 1,
    deadline: '2026-01-12 18:00',
    checkItems: 6,
    completedItems: 6
  }
])

const filteredTasks = computed(() => {
  return allTasks.value.filter(task => {
    const typeMatch = activeType.value === 0 || task.type === activeType.value
    const statusMatch = activeStatus.value === null || task.status === activeStatus.value
    return typeMatch && statusMatch
  })
})

const setActiveType = (type) => {
  activeType.value = type
}

const setActiveStatus = (status) => {
  activeStatus.value = status
}

const goToDetail = (task) => {
  uni.navigateTo({
    url: `/pages/inspection/detail?id=${task.id}`
  })
}
</script>

<style lang="scss" scoped>
.inspection-list {
  min-height: 100vh;
  background: #f5f5f5;
}

.filter-tabs {
  display: flex;
  background: #fff;
  padding: 16rpx 20rpx;
  overflow-x: auto;
  white-space: nowrap;
  gap: 12rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.tab-item {
  display: inline-flex;
  padding: 12rpx 24rpx;
  border-radius: 24rpx;
  background: #f0f0f0;
  font-size: 26rpx;
  color: #606266;
  flex-shrink: 0;
  
  &.active {
    background: linear-gradient(135deg, #2979ff, #5c9bff);
    color: #fff;
  }
  
  &:active {
    opacity: 0.8;
  }
}

.status-filter {
  display: flex;
  padding: 16rpx 20rpx;
  background: #fff;
  margin-top: 2rpx;
  gap: 20rpx;
}

.status-item {
  font-size: 26rpx;
  color: #909399;
  position: relative;
  padding: 8rpx 0;
  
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

.task-container {
  padding: 20rpx;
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
