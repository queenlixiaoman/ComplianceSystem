<template>
  <view class="records-page">
    <!-- 顶部统计 -->
    <view class="stats-header">
      <view class="stat-item">
        <text class="stat-value">{{ stats.totalRecords }}</text>
        <text class="stat-label">总记录数</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ stats.thisMonth }}</text>
        <text class="stat-label">本月新增</text>
      </view>
      <view class="stat-item">
        <text class="stat-value success">{{ stats.normalRate }}%</text>
        <text class="stat-label">合格率</text>
      </view>
    </view>
    
    <!-- 筛选栏 -->
    <view class="filter-bar">
      <view class="filter-item">
        <picker mode="selector" :range="typeOptions" range-key="name" @change="onTypeChange">
          <view class="picker-trigger">
            <text>{{ selectedTypeName }}</text>
            <text class="arrow">▼</text>
          </view>
        </picker>
      </view>
      <view class="filter-item">
        <picker mode="date" @change="onDateChange">
          <view class="picker-trigger">
            <text>{{ selectedDate || '选择日期' }}</text>
            <text class="arrow">▼</text>
          </view>
        </picker>
      </view>
      <view class="export-btn" @click="goExport">
        <text>📄 导出</text>
      </view>
    </view>
    
    <!-- 台账列表 -->
    <view class="records-list">
      <view 
        class="record-card" 
        v-for="record in filteredRecords" 
        :key="record.id"
        @click="viewRecordDetail(record)"
      >
        <view class="card-header">
          <view class="type-badge" :style="{ backgroundColor: getTypeColor(record.type) }">
            {{ record.typeName }}
          </view>
          <view class="status-badge" :class="record.status === 1 ? 'normal' : 'abnormal'">
            {{ record.status === 1 ? '合格' : '异常' }}
          </view>
        </view>
        
        <view class="card-body">
          <text class="record-title">{{ record.taskTitle }}</text>
          
          <view class="record-meta">
            <view class="meta-row">
              <text class="meta-icon">👤</text>
              <text class="meta-text">巡检人：{{ record.inspector }}</text>
            </view>
            <view class="meta-row">
              <text class="meta-icon">🕐</text>
              <text class="meta-text">{{ record.inspectTime }}</text>
            </view>
            <view class="meta-row">
              <text class="meta-icon">📍</text>
              <text class="meta-text">{{ record.location }}</text>
            </view>
          </view>
        </view>
        
        <view class="card-footer">
          <view class="check-summary">
            <text class="check-icon">✓</text>
            <text>{{ getCheckedCount(record) }}/{{ record.checkItems.length }} 项已检查</text>
          </view>
          <view class="view-btn">
            查看详情 →
          </view>
        </view>
      </view>
      
      <view class="empty-state" v-if="!filteredRecords.length">
        <text class="empty-icon">📚</text>
        <text class="empty-text">暂无台账记录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getInspectionHistory } from '@/api/inspection'
import { TASK_TYPES } from '@/api/inspection'

const loading = ref(true)
const stats = ref({
  totalRecords: 0,
  thisMonth: 0,
  normalRate: 0
})

const typeOptions = [
  { id: 0, name: '全部类型' },
  ...TASK_TYPES
]

const selectedTypeIndex = ref(0)
const selectedDate = ref('')

const selectedTypeName = computed(() => {
  return typeOptions[selectedTypeIndex.value].name
})

const records = ref([])

// 加载数据
const loadRecords = async () => {
  loading.value = true
  try {
    const params = {}
    if (selectedTypeIndex.value > 0) {
      params.type = typeOptions[selectedTypeIndex.value].id
    }
    if (selectedDate.value) {
      params.date = selectedDate.value
    }
    
    const data = await getInspectionHistory(params)
    records.value = data.list || data || []
    
    // 计算统计
    const total = records.value.length
    const normalCount = records.value.filter(r => r.status === 1 || r.status === 'passed').length
    stats.value = {
      totalRecords: total,
      thisMonth: total,
      normalRate: total > 0 ? Math.round(normalCount / total * 100) : 100
    }
  } catch (e) {
    console.error('加载记录失败:', e)
    // 使用默认数据
    records.value = [
      {
        id: 1,
        taskTitle: '日常消防检查',
        type: 1,
        typeName: '消防安全',
        inspector: '张三',
        inspectTime: '2026-01-27 09:00',
        location: '总店一楼',
        status: 1,
        checkItems: [{ name: '灭火器', checked: true }]
      }
    ]
    stats.value = { totalRecords: 1, thisMonth: 1, normalRate: 100 }
  } finally {
    loading.value = false
  }
}

const filteredRecords = computed(() => {
  return records.value.filter(record => {
    // 类型筛选
    if (selectedTypeIndex.value > 0) {
      const selectedType = typeOptions[selectedTypeIndex.value]
      if (record.type !== selectedType.id) return false
    }
    // 日期筛选
    if (selectedDate.value && record.inspectTime) {
      const recordDate = record.inspectTime.split(' ')[0]
      if (recordDate !== selectedDate.value) return false
    }
    return true
  })
})

const getTypeColor = (type) => {
  const typeInfo = TASK_TYPES.find(t => t.id === type)
  return typeInfo?.color || '#909399'
}

const getCheckedCount = (record) => {
  if (!record.checkItems) return 0
  return record.checkItems.filter(item => item.checked || item.passed).length
}

const onTypeChange = (e) => {
  selectedTypeIndex.value = e.detail.value
  loadRecords()
}

const onDateChange = (e) => {
  selectedDate.value = e.detail.value
  loadRecords()
}

const goExport = () => {
  uni.navigateTo({
    url: '/pages/records/export'
  })
}

const viewRecordDetail = (record) => {
  uni.navigateTo({
    url: `/pages/records/detail?id=${record.id}`
  })
}

onMounted(() => {
  loadRecords()
})
</script>

<style lang="scss" scoped>
.records-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.stats-header {
  display: flex;
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  padding: 30rpx;
}

.stat-item {
  flex: 1;
  text-align: center;
  color: #fff;
}

.stat-value {
  font-size: 48rpx;
  font-weight: 700;
  display: block;
  
  &.success {
    color: #90EE90;
  }
}

.stat-label {
  font-size: 24rpx;
  opacity: 0.9;
  margin-top: 4rpx;
}

.filter-bar {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 16rpx 20rpx;
  gap: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.filter-item {
  flex: 1;
}

.picker-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.export-btn {
  background: linear-gradient(135deg, #19be6b, #47d194);
  color: #fff;
  padding: 16rpx 24rpx;
  border-radius: 8rpx;
  font-size: 26rpx;
  
  &:active {
    opacity: 0.8;
  }
}

.records-list {
  padding: 20rpx;
}

.record-card {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
  
  &:active {
    background: #fafafa;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.type-badge {
  font-size: 22rpx;
  color: #fff;
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
}

.status-badge {
  font-size: 22rpx;
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
  
  &.normal {
    background: #e8f8ef;
    color: #19be6b;
  }
  
  &.abnormal {
    background: #fef0f0;
    color: #fa3534;
  }
}

.card-body {
  padding: 20rpx 24rpx;
}

.record-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #303133;
  display: block;
  margin-bottom: 16rpx;
}

.record-meta {
  .meta-row {
    display: flex;
    align-items: center;
    margin-bottom: 8rpx;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
}

.meta-icon {
  font-size: 24rpx;
  margin-right: 8rpx;
}

.meta-text {
  font-size: 26rpx;
  color: #909399;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #fafafa;
}

.check-summary {
  display: flex;
  align-items: center;
  font-size: 24rpx;
  color: #606266;
  
  .check-icon {
    color: #19be6b;
    margin-right: 8rpx;
  }
}

.view-btn {
  font-size: 26rpx;
  color: #2979ff;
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
