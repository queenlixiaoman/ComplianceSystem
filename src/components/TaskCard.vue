<template>
  <view class="task-card" :class="[`status-${task.status}`]" @click="handleClick">
    <view class="card-header">
      <view class="type-badge" :style="{ backgroundColor: typeColor }">
        <text class="type-icon">{{ typeIcon }}</text>
        <text class="type-name">{{ task.typeName }}</text>
      </view>
      <view class="status-tag" :class="`tag-${task.status}`">
        {{ statusText }}
      </view>
    </view>
    
    <view class="card-body">
      <text class="task-title">{{ task.title }}</text>
      <view class="task-progress" v-if="task.checkItems">
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
        </view>
        <text class="progress-text">{{ task.completedItems }}/{{ task.checkItems }}</text>
      </view>
    </view>
    
    <view class="card-footer">
      <view class="deadline">
        <text class="icon">⏰</text>
        <text class="time">{{ task.deadline }}</text>
      </view>
      <view class="arrow">
        <text>→</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { TASK_TYPES } from '@/api/inspection'

const props = defineProps({
  task: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['click'])

const typeInfo = computed(() => {
  return TASK_TYPES.find(t => t.id === props.task.type) || TASK_TYPES[0]
})

const typeIcon = computed(() => typeInfo.value.icon)
const typeColor = computed(() => typeInfo.value.color)

const statusText = computed(() => {
  const statusMap = {
    0: '待检查',
    1: '已完成',
    2: '已逾期'
  }
  return statusMap[props.task.status] || '未知'
})

const progressPercent = computed(() => {
  if (!props.task.checkItems) return 0
  return Math.round((props.task.completedItems / props.task.checkItems) * 100)
})

const handleClick = () => {
  emit('click', props.task)
}
</script>

<style lang="scss" scoped>
.task-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  
  &:active {
    transform: scale(0.98);
  }
  
  &.status-2 {
    border-left: 6rpx solid #fa3534;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.type-badge {
  display: flex;
  align-items: center;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  
  .type-icon {
    font-size: 24rpx;
    margin-right: 8rpx;
  }
  
  .type-name {
    font-size: 22rpx;
    color: #fff;
  }
}

.status-tag {
  font-size: 22rpx;
  padding: 4rpx 16rpx;
  border-radius: 16rpx;
  
  &.tag-0 {
    background: #e6f7ff;
    color: #2979ff;
  }
  
  &.tag-1 {
    background: #f0fff4;
    color: #19be6b;
  }
  
  &.tag-2 {
    background: #fff0f0;
    color: #fa3534;
  }
}

.card-body {
  margin-bottom: 16rpx;
}

.task-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  display: block;
  margin-bottom: 12rpx;
}

.task-progress {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.progress-bar {
  flex: 1;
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

.progress-text {
  font-size: 24rpx;
  color: #909399;
  min-width: 60rpx;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.deadline {
  display: flex;
  align-items: center;
  gap: 8rpx;
  
  .icon {
    font-size: 24rpx;
  }
  
  .time {
    font-size: 24rpx;
    color: #909399;
  }
}

.arrow {
  color: #c0c4cc;
  font-size: 28rpx;
}
</style>
