<template>
  <view class="records-page">
    <!-- 统计卡片 -->
    <view class="stats-card">
      <view class="stat-item">
        <text class="stat-value">{{ stats.total }}</text>
        <text class="stat-label">总记录</text>
      </view>
      <view class="stat-item">
        <text class="stat-value success">{{ stats.normal }}</text>
        <text class="stat-label">正常</text>
      </view>
      <view class="stat-item">
        <text class="stat-value danger">{{ stats.abnormal }}</text>
        <text class="stat-label">异常</text>
      </view>
    </view>
    
    <!-- 筛选 -->
    <view class="filter-bar">
      <picker mode="selector" :range="monthOptions" @change="onMonthChange">
        <view class="filter-picker">
          <text>{{ selectedMonth }}</text>
          <text class="arrow">▼</text>
        </view>
      </picker>
      
      <picker mode="selector" :range="typeOptions" range-key="name" @change="onTypeChange">
        <view class="filter-picker">
          <text>{{ selectedTypeName }}</text>
          <text class="arrow">▼</text>
        </view>
      </picker>
    </view>
    
    <!-- 记录列表 -->
    <view class="records-list">
      <view 
        class="record-item" 
        v-for="record in records" 
        :key="record.id"
        @click="viewDetail(record)"
      >
        <view class="record-date">
          <text class="date-day">{{ getDay(record.inspectTime) }}</text>
          <text class="date-month">{{ getMonth(record.inspectTime) }}</text>
        </view>
        
        <view class="record-content">
          <view class="record-header">
            <text class="record-title">{{ record.taskTitle }}</text>
            <view class="status-tag" :class="record.status === 1 ? 'normal' : 'abnormal'">
              {{ record.status === 1 ? '正常' : '异常' }}
            </view>
          </view>
          
          <view class="record-meta">
            <text class="meta-item">{{ record.typeName }}</text>
            <text class="meta-item">{{ record.checkItems.length }} 项检查</text>
          </view>
          
          <view class="record-location">
            <text class="location-icon">📍</text>
            <text class="location-text">{{ record.location }}</text>
          </view>
        </view>
      </view>
      
      <view class="empty-state" v-if="!records.length">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无巡检记录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { TASK_TYPES } from '@/api/inspection'

const stats = ref({
  total: 45,
  normal: 42,
  abnormal: 3
})

const monthOptions = ['全部月份', '2026-01', '2025-12', '2025-11']
const selectedMonthIndex = ref(0)
const selectedMonth = computed(() => monthOptions[selectedMonthIndex.value])

const typeOptions = [
  { id: 0, name: '全部类型' },
  ...TASK_TYPES
]
const selectedTypeIndex = ref(0)
const selectedTypeName = computed(() => typeOptions[selectedTypeIndex.value].name)

const records = ref([
  {
    id: 1,
    taskTitle: '消防设施日检',
    type: 1,
    typeName: '消防安全',
    inspectTime: '2026-01-12 09:30:00',
    location: '北京市朝阳区XX大厦A座',
    status: 1,
    checkItems: [{ name: '灭火器', checked: true }, { name: '消防通道', checked: true }]
  },
  {
    id: 2,
    taskTitle: '厨房卫生检查',
    type: 2,
    typeName: '食品安全',
    inspectTime: '2026-01-11 11:20:00',
    location: '北京市朝阳区XX大厦B座餐厅',
    status: 1,
    checkItems: [{ name: '冷藏温度', checked: true }, { name: '消毒设备', checked: true }]
  },
  {
    id: 3,
    taskTitle: '电梯安全巡检',
    type: 3,
    typeName: '设备检查',
    inspectTime: '2026-01-10 15:45:00',
    location: '北京市朝阳区XX大厦A座',
    status: 2,
    checkItems: [{ name: '电梯运行', checked: true }, { name: '应急电话', checked: false }]
  }
])

const onMonthChange = (e) => {
  selectedMonthIndex.value = e.detail.value
}

const onTypeChange = (e) => {
  selectedTypeIndex.value = e.detail.value
}

const getDay = (dateStr) => {
  return dateStr.split(' ')[0].split('-')[2]
}

const getMonth = (dateStr) => {
  const month = dateStr.split(' ')[0].split('-')[1]
  return `${month}月`
}

const viewDetail = (record) => {
  uni.showModal({
    title: record.taskTitle,
    content: `时间：${record.inspectTime}\n地点：${record.location}\n状态：${record.status === 1 ? '正常' : '异常'}`,
    showCancel: false
  })
}
</script>

<style lang="scss" scoped>
.records-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.stats-card {
  display: flex;
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  padding: 30rpx;
  color: #fff;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  font-size: 44rpx;
  font-weight: 700;
  display: block;
  
  &.success {
    color: #90EE90;
  }
  
  &.danger {
    color: #FF6B6B;
  }
}

.stat-label {
  font-size: 24rpx;
  opacity: 0.9;
  margin-top: 4rpx;
}

.filter-bar {
  display: flex;
  padding: 16rpx 20rpx;
  background: #fff;
  gap: 20rpx;
}

.filter-picker {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f5f5f5;
  padding: 16rpx 20rpx;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #606266;
}

.arrow {
  font-size: 20rpx;
  color: #909399;
}

.records-list {
  padding: 20rpx;
}

.record-item {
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

.record-date {
  width: 100rpx;
  background: linear-gradient(180deg, #2979ff, #5c9bff);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  padding: 20rpx 0;
}

.date-day {
  font-size: 40rpx;
  font-weight: 700;
}

.date-month {
  font-size: 22rpx;
  opacity: 0.9;
}

.record-content {
  flex: 1;
  padding: 20rpx;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}

.record-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #303133;
}

.status-tag {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  
  &.normal {
    background: #e8f8ef;
    color: #19be6b;
  }
  
  &.abnormal {
    background: #fef0f0;
    color: #fa3534;
  }
}

.record-meta {
  display: flex;
  gap: 20rpx;
  margin-bottom: 8rpx;
}

.meta-item {
  font-size: 24rpx;
  color: #909399;
}

.record-location {
  display: flex;
  align-items: center;
}

.location-icon {
  font-size: 20rpx;
  margin-right: 4rpx;
}

.location-text {
  font-size: 22rpx;
  color: #909399;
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
