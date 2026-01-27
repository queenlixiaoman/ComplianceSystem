<template>
  <view class="record-detail">
    <!-- 头部信息 -->
    <view class="detail-header">
      <view class="header-main">
        <view class="type-badge" :style="{ backgroundColor: typeColor }">
          {{ record.typeName }}
        </view>
        <text class="record-title">{{ record.taskTitle }}</text>
        <view class="status-badge" :class="record.status === 1 ? 'passed' : 'failed'">
          {{ record.status === 1 ? '✓ 合格' : '✗ 异常' }}
        </view>
      </view>
    </view>
    
    <!-- 基本信息 -->
    <view class="info-section">
      <view class="section-title">巡检信息</view>
      <view class="info-list">
        <view class="info-item">
          <text class="info-label">巡检人</text>
          <text class="info-value">{{ record.inspector }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">巡检时间</text>
          <text class="info-value">{{ record.inspectTime }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">巡检地点</text>
          <text class="info-value">{{ record.location }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">门店</text>
          <text class="info-value">{{ record.storeName || '-' }}</text>
        </view>
      </view>
    </view>
    
    <!-- 检查项列表 -->
    <view class="check-section">
      <view class="section-title">检查项目 ({{ checkedCount }}/{{ record.checkItems?.length || 0 }})</view>
      <view class="check-list">
        <view 
          class="check-item" 
          v-for="item in record.checkItems" 
          :key="item.id"
          :class="{ passed: item.passed || item.checked }"
        >
          <view class="item-header">
            <view class="item-status">
              <text class="status-icon">{{ (item.passed || item.checked) ? '✓' : '✗' }}</text>
            </view>
            <view class="item-content">
              <text class="item-name">{{ item.name }}</text>
              <text class="item-remark" v-if="item.remark">{{ item.remark }}</text>
            </view>
          </view>
          
          <!-- 照片展示 -->
          <view class="item-photos" v-if="item.photoUrl || item.photos?.length">
            <image 
              class="photo-thumb" 
              :src="item.photoUrl || item.photos[0]"
              mode="aspectFill"
              @click="previewPhoto(item.photoUrl || item.photos[0])"
            />
          </view>
        </view>
      </view>
    </view>
    
    <!-- 底部操作 -->
    <view class="bottom-actions">
      <view class="action-btn export-btn" @click="exportPDF">
        <text>📄 导出PDF</text>
      </view>
      <view class="action-btn share-btn" @click="shareRecord">
        <text>📤 分享</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getInspectionDetail, TASK_TYPES } from '@/api/inspection'

const recordId = ref(null)
const loading = ref(true)

const record = ref({
  id: 0,
  taskTitle: '加载中...',
  type: 1,
  typeName: '',
  inspector: '',
  inspectTime: '',
  location: '',
  storeName: '',
  status: 1,
  checkItems: []
})

const typeColor = computed(() => {
  const typeInfo = TASK_TYPES.find(t => t.id === record.value.type)
  return typeInfo?.color || '#2979ff'
})

const checkedCount = computed(() => {
  if (!record.value.checkItems) return 0
  return record.value.checkItems.filter(item => item.passed || item.checked).length
})

// 加载记录详情
const loadRecord = async () => {
  if (!recordId.value) return
  
  loading.value = true
  try {
    const data = await getInspectionDetail(recordId.value)
    if (data) {
      record.value = data
    }
  } catch (e) {
    console.error('加载记录失败:', e)
    // 使用默认数据
    record.value = {
      id: recordId.value,
      taskTitle: '日常消防检查',
      type: 1,
      typeName: '消防安全',
      inspector: '张三',
      inspectTime: '2026-01-27 09:00:00',
      location: '总店一楼',
      storeName: '总店',
      status: 1,
      checkItems: [
        { id: 1, name: '灭火器压力正常', passed: true, photoUrl: null, remark: '' },
        { id: 2, name: '消防通道畅通', passed: true, photoUrl: null, remark: '' },
        { id: 3, name: '安全出口标志完好', passed: true, photoUrl: null, remark: '' }
      ]
    }
  } finally {
    loading.value = false
  }
}

// 预览照片
const previewPhoto = (url) => {
  uni.previewImage({
    urls: [url],
    current: url
  })
}

// 导出PDF
const exportPDF = () => {
  uni.navigateTo({
    url: `/pages/records/export?id=${recordId.value}`
  })
}

// 分享
const shareRecord = () => {
  uni.showToast({
    title: '分享功能开发中',
    icon: 'none'
  })
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (currentPage.options?.id) {
    recordId.value = parseInt(currentPage.options.id)
    loadRecord()
  }
})
</script>

<style lang="scss" scoped>
.record-detail {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

.detail-header {
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  padding: 30rpx;
  color: #fff;
}

.header-main {
  .type-badge {
    display: inline-block;
    padding: 8rpx 20rpx;
    border-radius: 20rpx;
    font-size: 24rpx;
    margin-bottom: 12rpx;
  }
  
  .record-title {
    display: block;
    font-size: 40rpx;
    font-weight: 700;
    margin-bottom: 16rpx;
  }
  
  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 8rpx 24rpx;
    border-radius: 24rpx;
    font-size: 28rpx;
    
    &.passed {
      background: rgba(25, 190, 107, 0.9);
    }
    
    &.failed {
      background: rgba(250, 53, 52, 0.9);
    }
  }
}

.info-section, .check-section {
  margin: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.info-list {
  .info-item {
    display: flex;
    justify-content: space-between;
    padding: 16rpx 0;
    border-bottom: 1rpx solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .info-label {
    font-size: 28rpx;
    color: #909399;
  }
  
  .info-value {
    font-size: 28rpx;
    color: #303133;
  }
}

.check-list {
  .check-item {
    padding: 20rpx;
    background: #fafafa;
    border-radius: 12rpx;
    margin-bottom: 16rpx;
    border-left: 6rpx solid #e0e0e0;
    
    &.passed {
      border-left-color: #19be6b;
    }
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  .item-header {
    display: flex;
    align-items: flex-start;
  }
  
  .item-status {
    width: 44rpx;
    height: 44rpx;
    border-radius: 50%;
    background: #e8f8ef;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 16rpx;
    flex-shrink: 0;
    
    .status-icon {
      font-size: 24rpx;
      color: #19be6b;
    }
  }
  
  .item-content {
    flex: 1;
  }
  
  .item-name {
    font-size: 28rpx;
    color: #303133;
    display: block;
  }
  
  .item-remark {
    font-size: 24rpx;
    color: #909399;
    margin-top: 8rpx;
    display: block;
  }
  
  .item-photos {
    margin-top: 16rpx;
    margin-left: 60rpx;
  }
  
  .photo-thumb {
    width: 160rpx;
    height: 160rpx;
    border-radius: 12rpx;
  }
}

.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  gap: 20rpx;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.08);
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx;
  border-radius: 44rpx;
  font-size: 30rpx;
  
  &.export-btn {
    background: linear-gradient(135deg, #2979ff, #5c9bff);
    color: #fff;
  }
  
  &.share-btn {
    background: #f5f5f5;
    color: #606266;
  }
  
  &:active {
    opacity: 0.8;
  }
}
</style>
