<template>
  <view class="warning-detail">
    <!-- 预警头部 -->
    <view class="warning-header" :class="`level-${warning.level}`">
      <view class="header-icon">
        <text>{{ getTypeIcon(warning.type) }}</text>
      </view>
      <view class="header-info">
        <view class="level-badge">{{ warning.levelName }}风险</view>
        <text class="warning-title">{{ warning.title }}</text>
        <text class="warning-type">{{ warning.typeName }}</text>
      </view>
    </view>
    
    <!-- 预警详情 -->
    <view class="detail-section">
      <view class="section-title">预警详情</view>
      <view class="detail-card">
        <view class="detail-item">
          <text class="detail-label">预警内容</text>
          <text class="detail-value">{{ warning.content }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">产生时间</text>
          <text class="detail-value">{{ warning.createTime }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">当前状态</text>
          <view class="status-badge" :class="warning.status === 0 ? 'pending' : 'done'">
            {{ warning.status === 0 ? '待处理' : '已处理' }}
          </view>
        </view>
      </view>
    </view>
    
    <!-- 关联任务 -->
    <view class="related-section" v-if="warning.relatedTask">
      <view class="section-title">关联任务</view>
      <view class="related-card" @click="goToTask">
        <view class="related-info">
          <text class="related-title">{{ warning.relatedTask.title }}</text>
          <text class="related-hint">点击查看任务详情</text>
        </view>
        <text class="arrow">→</text>
      </view>
    </view>
    
    <!-- 处理记录（已处理时显示） -->
    <view class="handle-section" v-if="warning.status === 1">
      <view class="section-title">处理记录</view>
      <view class="handle-card">
        <view class="handle-item">
          <text class="handle-label">处理时间</text>
          <text class="handle-value">{{ warning.handleTime }}</text>
        </view>
        <view class="handle-item">
          <text class="handle-label">处理说明</text>
          <text class="handle-value">{{ warning.handleRemark || '无备注' }}</text>
        </view>
      </view>
    </view>
    
    <!-- 处理表单（待处理时显示） -->
    <view class="action-section" v-if="warning.status === 0">
      <view class="section-title">处理预警</view>
      <view class="action-card">
        <view class="form-item">
          <text class="form-label">处理说明</text>
          <textarea 
            class="form-textarea"
            v-model="handleRemark"
            placeholder="请输入处理说明..."
            placeholder-class="placeholder"
          ></textarea>
        </view>
        
        <view class="quick-remarks">
          <text class="quick-label">快捷输入：</text>
          <view class="quick-tags">
            <view 
              class="quick-tag" 
              v-for="remark in quickRemarks" 
              :key="remark"
              @click="selectQuickRemark(remark)"
            >
              {{ remark }}
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 底部操作 -->
    <view class="bottom-action" v-if="warning.status === 0">
      <view class="ignore-btn" @click="ignoreWarning">
        忽略预警
      </view>
      <view class="handle-btn" @click="handleWarning">
        确认处理
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { mockWarnings, WARNING_TYPES } from '@/api/warning'

const warningId = ref(1)
const warning = ref(mockWarnings[0])
const handleRemark = ref('')

const quickRemarks = [
  '已检查确认正常',
  '已完成整改',
  '已安排人员处理',
  '误报，无需处理'
]

const getTypeIcon = (type) => {
  const typeInfo = WARNING_TYPES.find(t => t.id === type)
  return typeInfo?.icon || '⚠️'
}

const selectQuickRemark = (remark) => {
  handleRemark.value = remark
}

const goToTask = () => {
  if (warning.value.relatedTask) {
    uni.navigateTo({
      url: `/pages/inspection/detail?id=${warning.value.relatedTask.id}`
    })
  }
}

const ignoreWarning = () => {
  uni.showModal({
    title: '确认忽略',
    content: '确定要忽略此预警吗？忽略后将不再提醒。',
    success: (res) => {
      if (res.confirm) {
        doIgnore()
      }
    }
  })
}

const doIgnore = () => {
  uni.showLoading({ title: '处理中...' })
  setTimeout(() => {
    uni.hideLoading()
    warning.value.status = 1
    warning.value.handleTime = formatTime(new Date())
    warning.value.handleRemark = '已忽略'
    uni.showToast({ title: '已忽略', icon: 'success' })
  }, 500)
}

const handleWarning = () => {
  if (!handleRemark.value.trim()) {
    uni.showToast({
      title: '请输入处理说明',
      icon: 'none'
    })
    return
  }
  
  uni.showLoading({ title: '处理中...' })
  setTimeout(() => {
    uni.hideLoading()
    warning.value.status = 1
    warning.value.handleTime = formatTime(new Date())
    warning.value.handleRemark = handleRemark.value
    uni.showToast({ title: '处理成功', icon: 'success' })
  }, 500)
}

const formatTime = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (currentPage.options?.id) {
    warningId.value = parseInt(currentPage.options.id)
    const found = mockWarnings.find(w => w.id === warningId.value)
    if (found) {
      warning.value = { ...found }
    }
  }
})
</script>

<style lang="scss" scoped>
.warning-detail {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

.warning-header {
  display: flex;
  align-items: center;
  padding: 40rpx 30rpx;
  color: #fff;
  
  &.level-1 {
    background: linear-gradient(135deg, #bfbfbf, #909399);
  }
  
  &.level-2 {
    background: linear-gradient(135deg, #ffb74d, #ff9900);
  }
  
  &.level-3 {
    background: linear-gradient(135deg, #ff6b6b, #fa3534);
  }
}

.header-icon {
  width: 100rpx;
  height: 100rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 50rpx;
  margin-right: 24rpx;
}

.header-info {
  flex: 1;
}

.level-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  padding: 4rpx 16rpx;
  border-radius: 16rpx;
  font-size: 22rpx;
  margin-bottom: 8rpx;
}

.warning-title {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  margin-bottom: 8rpx;
}

.warning-type {
  font-size: 26rpx;
  opacity: 0.9;
}

.detail-section,
.related-section,
.handle-section,
.action-section {
  padding: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16rpx;
}

.detail-card,
.related-card,
.handle-card,
.action-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.detail-item,
.handle-item {
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
}

.detail-label,
.handle-label {
  display: block;
  font-size: 24rpx;
  color: #909399;
  margin-bottom: 8rpx;
}

.detail-value,
.handle-value {
  font-size: 28rpx;
  color: #303133;
  line-height: 1.6;
}

.status-badge {
  display: inline-block;
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  
  &.pending {
    background: #fef0f0;
    color: #fa3534;
  }
  
  &.done {
    background: #e8f8ef;
    color: #19be6b;
  }
}

.related-card {
  display: flex;
  align-items: center;
  
  &:active {
    background: #fafafa;
  }
}

.related-info {
  flex: 1;
}

.related-title {
  display: block;
  font-size: 28rpx;
  color: #303133;
  font-weight: 500;
}

.related-hint {
  font-size: 24rpx;
  color: #909399;
  margin-top: 4rpx;
}

.arrow {
  font-size: 28rpx;
  color: #c0c4cc;
}

.form-item {
  margin-bottom: 20rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #606266;
  margin-bottom: 12rpx;
}

.form-textarea {
  width: 100%;
  height: 160rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  padding: 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.placeholder {
  color: #c0c4cc;
}

.quick-remarks {
  margin-top: 16rpx;
}

.quick-label {
  font-size: 24rpx;
  color: #909399;
}

.quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 12rpx;
}

.quick-tag {
  padding: 10rpx 20rpx;
  background: #f0f0f0;
  border-radius: 20rpx;
  font-size: 24rpx;
  color: #606266;
  
  &:active {
    background: #e0e0e0;
  }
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

.ignore-btn {
  flex: 1;
  text-align: center;
  padding: 24rpx;
  border: 2rpx solid #909399;
  border-radius: 44rpx;
  font-size: 30rpx;
  color: #909399;
  
  &:active {
    background: #f5f5f5;
  }
}

.handle-btn {
  flex: 2;
  text-align: center;
  padding: 24rpx;
  background: linear-gradient(135deg, #19be6b, #47d194);
  border-radius: 44rpx;
  font-size: 30rpx;
  color: #fff;
  font-weight: 600;
  
  &:active {
    opacity: 0.9;
  }
}
</style>
