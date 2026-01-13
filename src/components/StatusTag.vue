<template>
  <view class="status-tag" :class="[`type-${type}`, size]">
    <text class="tag-text">{{ text }}</text>
  </view>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'default' // default, success, warning, danger, info
  },
  size: {
    type: String,
    default: 'normal' // small, normal, large
  }
})
</script>

<style lang="scss" scoped>
.status-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6rpx;
  
  &.small {
    padding: 4rpx 12rpx;
    
    .tag-text {
      font-size: 20rpx;
    }
  }
  
  &.normal {
    padding: 6rpx 16rpx;
    
    .tag-text {
      font-size: 24rpx;
    }
  }
  
  &.large {
    padding: 8rpx 20rpx;
    
    .tag-text {
      font-size: 28rpx;
    }
  }
  
  &.type-default {
    background: #f0f0f0;
    
    .tag-text {
      color: #606266;
    }
  }
  
  &.type-success {
    background: #e8f8ef;
    
    .tag-text {
      color: #19be6b;
    }
  }
  
  &.type-warning {
    background: #fef0e5;
    
    .tag-text {
      color: #ff9900;
    }
  }
  
  &.type-danger {
    background: #fef0f0;
    
    .tag-text {
      color: #fa3534;
    }
  }
  
  &.type-info {
    background: #e6f7ff;
    
    .tag-text {
      color: #2979ff;
    }
  }
}

.tag-text {
  font-weight: 500;
}
</style>
