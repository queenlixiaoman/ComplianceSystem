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
import { ref, computed, onMounted } from 'vue'
import TaskCard from '@/components/TaskCard.vue'
import { getTaskList, TASK_TYPES } from '@/api/inspection'

const taskTypes = TASK_TYPES
const activeType = ref(0)
const activeStatus = ref(null)
const allTasks = ref([])
const loading = ref(false)

const loadTasks = async () => {
  loading.value = true
  try {
    const params = {}
    if (activeStatus.value !== null) {
      const statusMap = { 0: 'pending', 1: 'completed', 2: 'overdue' }
      params.status = statusMap[activeStatus.value]
    }
    const data = await getTaskList(params)
    allTasks.value = data.list || data || []
  } catch (e) {
    console.error('加载任务失败:', e)
  } finally {
    loading.value = false
  }
}

const filteredTasks = computed(() => {
  return allTasks.value.filter(task => {
    const typeMatch = activeType.value === 0 || task.type === activeType.value
    // 如果 API 已经过滤了状态，这里就可以简化，但保留逻辑以防万一
    const statusMap = { 'pending': 0, 'completed': 1, 'overdue': 2 }
    const taskStatus = typeof task.status === 'string' ? statusMap[task.status] : task.status
    const statusMatch = activeStatus.value === null || taskStatus === activeStatus.value
    return typeMatch && statusMatch
  })
})

const setActiveType = (type) => {
  activeType.value = type
}

const setActiveStatus = (status) => {
  activeStatus.value = status
  loadTasks() // 状态改变重新请求
}

const goToDetail = (task) => {
  uni.navigateTo({
    url: `/pages/inspection/detail?id=${task.id}`
  })
}

onMounted(() => {
  loadTasks()
})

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
