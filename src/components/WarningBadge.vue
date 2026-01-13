<template>
  <view class="warning-badge" :class="[`level-${level}`]" @click="handleClick">
    <view class="badge-icon">
      <text>{{ icon }}</text>
    </view>
    <view class="badge-content">
      <text class="badge-count">{{ count }}</text>
      <text class="badge-label">{{ label }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  count: {
    type: Number,
    default: 0
  },
  label: {
    type: String,
    default: '预警'
  },
  level: {
    type: Number,
    default: 1 // 1低 2中 3高
  },
  icon: {
    type: String,
    default: '⚠️'
  }
})

const emit = defineEmits(['click'])

const handleClick = () => {
  emit('click')
}
</script>

<style lang="scss" scoped>
.warning-badge {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  border-radius: 12rpx;
  background: #fff;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  
  &.level-1 {
    border-left: 6rpx solid #909399;
  }
  
  &.level-2 {
    border-left: 6rpx solid #ff9900;
  }
  
  &.level-3 {
    border-left: 6rpx solid #fa3534;
  }
  
  &:active {
    opacity: 0.8;
  }
}

.badge-icon {
  font-size: 40rpx;
  margin-right: 16rpx;
}

.badge-content {
  display: flex;
  flex-direction: column;
}

.badge-count {
  font-size: 36rpx;
  font-weight: 700;
  color: #303133;
}

.badge-label {
  font-size: 24rpx;
  color: #909399;
}
</style>
