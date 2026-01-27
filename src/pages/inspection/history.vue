<template>
  <view class="history-page">
    <!-- 搜索筛选 -->
    <view class="search-bar">
      <view class="search-input">
        <text class="search-icon">🔍</text>
        <input 
          v-model="searchKeyword"
          placeholder="搜索任务名称"
          placeholder-class="placeholder"
        />
      </view>
    </view>
    
    <!-- 日期筛选 -->
    <view class="date-filter">
      <picker mode="date" @change="onStartDateChange">
        <view class="date-picker">
          <text>{{ startDate || '开始日期' }}</text>
        </view>
      </picker>
      <text class="date-separator">至</text>
      <picker mode="date" @change="onEndDateChange">
        <view class="date-picker">
          <text>{{ endDate || '结束日期' }}</text>
        </view>
      </picker>
      <view class="clear-btn" v-if="startDate || endDate" @click="clearDateFilter">
        清除
      </view>
    </view>
    
    <!-- 历史记录列表 -->
    <view class="history-list">
      <view 
        class="history-item" 
        v-for="record in filteredRecords" 
        :key="record.id"
        @click="viewDetail(record)"
      >
        <view class="item-header">
          <view class="type-tag" :style="{ backgroundColor: getTypeColor(record.type) }">
            {{ record.typeName }}
          </view>
          <view class="status-tag" :class="record.status === 1 ? 'normal' : 'abnormal'">
            {{ record.status === 1 ? '正常' : '异常' }}
          </view>
        </view>
        
        <text class="item-title">{{ record.taskTitle }}</text>
        
        <view class="item-info">
          <view class="info-row">
            <text class="info-icon">👤</text>
            <text class="info-text">{{ record.inspector }}</text>
          </view>
          <view class="info-row">
            <text class="info-icon">📍</text>
            <text class="info-text">{{ record.location }}</text>
          </view>
          <view class="info-row">
            <text class="info-icon">🕐</text>
            <text class="info-text">{{ record.inspectTime }}</text>
          </view>
        </view>
        
        <view class="item-footer">
          <text class="check-count">{{ record.checkItems.length }} 个检查项</text>
          <text class="arrow">→</text>
        </view>
      </view>
      
      <view class="empty-state" v-if="!filteredRecords.length">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无历史记录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getRecordList } from '@/api/records'
import { TASK_TYPES } from '@/api/inspection'

const searchKeyword = ref('')
const startDate = ref('')
const endDate = ref('')
const records = ref([])
const loading = ref(false)

const loadRecords = async () => {
  loading.value = true
  try {
    const params = {
      keyword: searchKeyword.value,
      startDate: startDate.value,
      endDate: endDate.value
    }
    const data = await getRecordList(params)
    records.value = data.list || data || []
  } catch (e) {
    console.error('加载历史记录失败:', e)
  } finally {
    loading.value = false
  }
}


const filteredRecords = computed(() => {
  return records.value.filter(record => {
    // 关键字筛选
    if (searchKeyword.value && !record.taskTitle.includes(searchKeyword.value)) {
      return false
    }
    // 日期筛选
    if (startDate.value) {
      const recordDate = record.inspectTime.split(' ')[0]
      if (recordDate < startDate.value) return false
    }
    if (endDate.value) {
      const recordDate = record.inspectTime.split(' ')[0]
      if (recordDate > endDate.value) return false
    }
    return true
  })
})

const getTypeColor = (type) => {
  const typeInfo = TASK_TYPES.find(t => t.id === type)
  return typeInfo?.color || '#909399'
}

const onStartDateChange = (e) => {
  startDate.value = e.detail.value
  loadRecords()
}

const onEndDateChange = (e) => {
  endDate.value = e.detail.value
  loadRecords()
}

const clearDateFilter = () => {
  startDate.value = ''
  endDate.value = ''
  loadRecords()
}

const viewDetail = (record) => {
  uni.navigateTo({
    url: `/pages/records/detail?id=${record.id}`
  })
}

onMounted(() => {
  loadRecords()
})

</script>

<style lang="scss" scoped>
.history-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.search-bar {
  padding: 20rpx;
  background: #fff;
}

.search-input {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 40rpx;
  padding: 16rpx 24rpx;
  
  .search-icon {
    margin-right: 12rpx;
    font-size: 28rpx;
  }
  
  input {
    flex: 1;
    font-size: 28rpx;
  }
}

.placeholder {
  color: #c0c4cc;
}

.date-filter {
  display: flex;
  align-items: center;
  padding: 16rpx 20rpx;
  background: #fff;
  margin-top: 2rpx;
  gap: 16rpx;
}

.date-picker {
  flex: 1;
  background: #f5f5f5;
  padding: 16rpx 20rpx;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #606266;
  text-align: center;
}

.date-separator {
  color: #909399;
  font-size: 26rpx;
}

.clear-btn {
  font-size: 26rpx;
  color: #2979ff;
  padding: 8rpx 16rpx;
}

.history-list {
  padding: 20rpx;
}

.history-item {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  
  &:active {
    background: #fafafa;
  }
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.type-tag {
  font-size: 22rpx;
  color: #fff;
  padding: 4rpx 16rpx;
  border-radius: 16rpx;
}

.status-tag {
  font-size: 22rpx;
  padding: 4rpx 16rpx;
  border-radius: 16rpx;
  
  &.normal {
    background: #e8f8ef;
    color: #19be6b;
  }
  
  &.abnormal {
    background: #fef0f0;
    color: #fa3534;
  }
}

.item-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  display: block;
  margin-bottom: 16rpx;
}

.item-info {
  margin-bottom: 16rpx;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.info-icon {
  font-size: 24rpx;
  margin-right: 8rpx;
}

.info-text {
  font-size: 24rpx;
  color: #909399;
}

.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.check-count {
  font-size: 24rpx;
  color: #606266;
}

.arrow {
  color: #c0c4cc;
  font-size: 28rpx;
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
