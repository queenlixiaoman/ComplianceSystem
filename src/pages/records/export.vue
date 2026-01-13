<template>
  <view class="export-page">
    <!-- 导出设置 -->
    <view class="export-section">
      <view class="section-title">导出设置</view>
      
      <view class="form-card">
        <!-- 选择类型 -->
        <view class="form-item">
          <text class="form-label">台账类型</text>
          <picker mode="selector" :range="typeOptions" range-key="name" @change="onTypeChange">
            <view class="form-picker">
              <text>{{ selectedTypeName }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        
        <!-- 时间范围 -->
        <view class="form-item">
          <text class="form-label">开始日期</text>
          <picker mode="date" @change="onStartDateChange">
            <view class="form-picker">
              <text>{{ startDate || '请选择' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        
        <view class="form-item">
          <text class="form-label">结束日期</text>
          <picker mode="date" @change="onEndDateChange">
            <view class="form-picker">
              <text>{{ endDate || '请选择' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        
        <!-- 快捷选择 -->
        <view class="quick-select">
          <view 
            class="quick-btn" 
            v-for="item in quickOptions" 
            :key="item.value"
            :class="{ active: quickActive === item.value }"
            @click="selectQuick(item)"
          >
            {{ item.label }}
          </view>
        </view>
      </view>
    </view>
    
    <!-- 预览信息 -->
    <view class="preview-section">
      <view class="section-title">导出预览</view>
      
      <view class="preview-card">
        <view class="preview-item">
          <text class="preview-label">台账类型</text>
          <text class="preview-value">{{ selectedTypeName }}</text>
        </view>
        <view class="preview-item">
          <text class="preview-label">时间范围</text>
          <text class="preview-value">{{ dateRangeText }}</text>
        </view>
        <view class="preview-item">
          <text class="preview-label">预计记录数</text>
          <text class="preview-value highlight">{{ estimatedCount }} 条</text>
        </view>
        <view class="preview-item">
          <text class="preview-label">导出格式</text>
          <text class="preview-value">PDF</text>
        </view>
      </view>
    </view>
    
    <!-- 导出说明 -->
    <view class="tips-section">
      <view class="section-title">导出说明</view>
      <view class="tips-card">
        <view class="tip-item">
          <text class="tip-icon">📋</text>
          <text class="tip-text">导出的PDF包含完整的巡检记录、照片、位置和时间信息</text>
        </view>
        <view class="tip-item">
          <text class="tip-icon">✅</text>
          <text class="tip-text">所有数据均有防篡改哈希值，可用于应对监管检查</text>
        </view>
        <view class="tip-item">
          <text class="tip-icon">📱</text>
          <text class="tip-text">导出完成后可直接分享或保存到本地</text>
        </view>
      </view>
    </view>
    
    <!-- 底部按钮 -->
    <view class="bottom-action">
      <view class="preview-btn" @click="previewPdf">
        预览PDF
      </view>
      <view class="export-btn" @click="exportPdf">
        <text>📄 立即导出</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { TASK_TYPES } from '@/api/inspection'
import { exportToFile, formatDateRange } from '@/utils/export'

const typeOptions = [
  { id: 0, name: '全部类型' },
  ...TASK_TYPES
]

const selectedTypeIndex = ref(0)
const startDate = ref('')
const endDate = ref('')
const quickActive = ref('')

const selectedTypeName = computed(() => {
  return typeOptions[selectedTypeIndex.value].name
})

const dateRangeText = computed(() => {
  if (!startDate.value && !endDate.value) return '请选择时间范围'
  if (startDate.value && endDate.value) {
    return `${startDate.value} 至 ${endDate.value}`
  }
  return startDate.value || endDate.value
})

const estimatedCount = computed(() => {
  // 模拟估算记录数
  if (!startDate.value || !endDate.value) return 0
  
  const start = new Date(startDate.value)
  const end = new Date(endDate.value)
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1
  
  // 假设每天平均2条记录
  return Math.max(0, days * 2)
})

const quickOptions = [
  { label: '近7天', value: '7d' },
  { label: '近30天', value: '30d' },
  { label: '近3个月', value: '3m' },
  { label: '本月', value: 'month' }
]

const onTypeChange = (e) => {
  selectedTypeIndex.value = e.detail.value
}

const onStartDateChange = (e) => {
  startDate.value = e.detail.value
  quickActive.value = ''
}

const onEndDateChange = (e) => {
  endDate.value = e.detail.value
  quickActive.value = ''
}

const selectQuick = (item) => {
  quickActive.value = item.value
  const today = new Date()
  const formatDate = (d) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  
  endDate.value = formatDate(today)
  
  let start = new Date()
  
  switch (item.value) {
    case '7d':
      start.setDate(today.getDate() - 6)
      break
    case '30d':
      start.setDate(today.getDate() - 29)
      break
    case '3m':
      start.setMonth(today.getMonth() - 3)
      break
    case 'month':
      start = new Date(today.getFullYear(), today.getMonth(), 1)
      break
  }
  
  startDate.value = formatDate(start)
}

const previewPdf = () => {
  if (!startDate.value || !endDate.value) {
    uni.showToast({
      title: '请选择时间范围',
      icon: 'none'
    })
    return
  }
  
  uni.showToast({
    title: '预览功能开发中',
    icon: 'none'
  })
}

const exportPdf = async () => {
  if (!startDate.value || !endDate.value) {
    uni.showToast({
      title: '请选择时间范围',
      icon: 'none'
    })
    return
  }
  
  try {
    const result = await exportToFile({
      type: typeOptions[selectedTypeIndex.value].id,
      startDate: startDate.value,
      endDate: endDate.value
    }, `台账_${startDate.value}_${endDate.value}`)
    
    if (result.success) {
      uni.showModal({
        title: '导出成功',
        content: '台账PDF已生成，是否立即分享？',
        confirmText: '分享',
        cancelText: '稍后',
        success: (res) => {
          if (res.confirm) {
            // 分享逻辑
          }
        }
      })
    }
  } catch (err) {
    console.error('导出失败', err)
  }
}
</script>

<style lang="scss" scoped>
.export-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 160rpx;
}

.export-section,
.preview-section,
.tips-section {
  padding: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16rpx;
}

.form-card,
.preview-card,
.tips-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.form-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-of-type {
    border-bottom: none;
  }
}

.form-label {
  width: 160rpx;
  font-size: 28rpx;
  color: #606266;
}

.form-picker {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f5f5f5;
  padding: 16rpx 20rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #303133;
}

.arrow {
  font-size: 20rpx;
  color: #909399;
}

.quick-select {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
  flex-wrap: wrap;
}

.quick-btn {
  padding: 12rpx 24rpx;
  background: #f0f0f0;
  border-radius: 24rpx;
  font-size: 26rpx;
  color: #606266;
  
  &.active {
    background: linear-gradient(135deg, #2979ff, #5c9bff);
    color: #fff;
  }
  
  &:active {
    opacity: 0.8;
  }
}

.preview-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
}

.preview-label {
  font-size: 28rpx;
  color: #909399;
}

.preview-value {
  font-size: 28rpx;
  color: #303133;
  
  &.highlight {
    color: #2979ff;
    font-weight: 600;
  }
}

.tip-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 16rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.tip-icon {
  font-size: 28rpx;
  margin-right: 12rpx;
}

.tip-text {
  flex: 1;
  font-size: 26rpx;
  color: #606266;
  line-height: 1.6;
}

.bottom-action {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 20rpx;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.08);
}

.preview-btn {
  flex: 1;
  text-align: center;
  padding: 24rpx;
  border: 2rpx solid #2979ff;
  border-radius: 44rpx;
  font-size: 30rpx;
  color: #2979ff;
  
  &:active {
    background: #f0f7ff;
  }
}

.export-btn {
  flex: 2;
  text-align: center;
  padding: 24rpx;
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  border-radius: 44rpx;
  font-size: 30rpx;
  color: #fff;
  font-weight: 600;
  
  &:active {
    opacity: 0.9;
  }
}
</style>
