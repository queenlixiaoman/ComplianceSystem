<template>
  <view class="inspection-detail">
    <!-- 任务信息头部 -->
    <view class="task-header">
      <view class="header-main">
        <view class="type-badge" :style="{ backgroundColor: typeColor }">
          <text>{{ typeIcon }} {{ task.typeName }}</text>
        </view>
        <text class="task-title">{{ task.title }}</text>
        <view class="task-meta">
          <text class="meta-item">⏰ 截止: {{ task.deadline }}</text>
        </view>
      </view>
      <view class="progress-info">
        <text class="progress-text">完成进度: {{ completedCount }}/{{ checkItems.length }}</text>
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
        </view>
      </view>
    </view>
    
    <!-- 定位信息 -->
    <view class="location-info" v-if="currentLocation">
      <view class="location-icon">📍</view>
      <view class="location-text">
        <text class="location-label">当前位置</text>
        <text class="location-value">{{ locationAddress }}</text>
      </view>
      <view class="refresh-btn" @click="refreshLocation">刷新</view>
    </view>
    
    <!-- 检查项列表 -->
    <view class="check-list">
      <view class="section-title">检查项目</view>
      
      <view 
        class="check-item" 
        v-for="(item, index) in checkItems" 
        :key="item.id"
        :class="{ completed: item.checked }"
      >
        <view class="item-header" @click="toggleItem(index)">
          <view class="checkbox" :class="{ checked: item.checked }">
            <text v-if="item.checked">✓</text>
          </view>
          <view class="item-content">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-required" v-if="item.requirePhoto">需拍照</text>
          </view>
        </view>
        
        <!-- 拍照区域 -->
        <view class="photo-area" v-if="item.requirePhoto && item.checked">
          <PhotoCapture 
            v-model="item.photoData"
            :required="item.requirePhoto"
            @captured="onPhotoCaptured(index, $event)"
          />
        </view>
        
        <!-- 备注 -->
        <view class="remark-area" v-if="item.checked">
          <input 
            class="remark-input"
            v-model="item.remark"
            placeholder="添加备注（可选）"
            placeholder-class="placeholder"
          />
        </view>
      </view>
    </view>
    
    <!-- 底部操作 -->
    <view class="bottom-action">
      <view class="action-info">
        <text>已完成 {{ completedCount }}/{{ checkItems.length }} 项</text>
      </view>
      <view class="submit-btn" :class="{ disabled: !canSubmit }" @click="submitInspection">
        <text>提交巡检</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import PhotoCapture from '@/components/PhotoCapture.vue'
import { TASK_TYPES, getTaskDetail, submitInspection as submitInspectionAPI } from '@/api/inspection'
import { getCurrentLocation } from '@/utils/location'

// 获取任务ID
const taskId = ref(null)
const loading = ref(true)
const submitting = ref(false)

// 任务信息
const task = ref({
  id: 0,
  title: '加载中...',
  type: 1,
  typeName: '',
  deadline: '',
  storeName: ''
})

// 检查项
const checkItems = ref([])

// 当前位置
const currentLocation = ref(null)
const locationAddress = ref('定位中...')

// 类型信息
const typeInfo = computed(() => {
  return TASK_TYPES.find(t => t.id === task.value.type) || TASK_TYPES[0]
})

const typeIcon = computed(() => typeInfo.value?.icon || '📋')
const typeColor = computed(() => typeInfo.value?.color || '#2979ff')

// 完成数量
const completedCount = computed(() => {
  return checkItems.value.filter(item => item.checked).length
})

// 进度百分比
const progressPercent = computed(() => {
  if (checkItems.value.length === 0) return 0
  return Math.round((completedCount.value / checkItems.value.length) * 100)
})

// 是否可以提交
const canSubmit = computed(() => {
  // 检查所有必填拍照项是否已拍照
  return checkItems.value.every(item => {
    if (!item.checked) return true // 未勾选的项不需要验证
    if (item.requirePhoto && !item.photoUrl) return false
    return true
  }) && completedCount.value > 0 && !submitting.value
})

// 加载任务详情
const loadTask = async () => {
  if (!taskId.value) return
  
  loading.value = true
  try {
    const data = await getTaskDetail(taskId.value)
    if (data) {
      task.value = data
      // 初始化检查项状态
      checkItems.value = (data.checkItems || []).map(item => ({
        ...item,
        checked: false,
        photoUrl: null,
        remark: ''
      }))
    }
  } catch (e) {
    console.error('加载任务失败:', e)
    // 使用默认数据
    checkItems.value = [
      { id: 1, name: '灭火器压力正常', requirePhoto: true, checked: false, photoUrl: null, remark: '' },
      { id: 2, name: '消防通道畅通', requirePhoto: true, checked: false, photoUrl: null, remark: '' },
      { id: 3, name: '安全出口标志完好', requirePhoto: false, checked: false, photoUrl: null, remark: '' },
      { id: 4, name: '消防栓可用', requirePhoto: true, checked: false, photoUrl: null, remark: '' }
    ]
    task.value = {
      id: taskId.value,
      title: '日常消防检查',
      type: 1,
      typeName: '消防安全',
      deadline: '今天 18:00',
      storeName: '总店'
    }
  } finally {
    loading.value = false
  }
}

// 切换检查项
const toggleItem = (index) => {
  checkItems.value[index].checked = !checkItems.value[index].checked
}

// 拍照完成
const onPhotoCaptured = (index, photoData) => {
  checkItems.value[index].photoUrl = photoData.url || photoData
}

// 刷新定位
const refreshLocation = async () => {
  try {
    locationAddress.value = '定位中...'
    const loc = await getCurrentLocation()
    currentLocation.value = loc
    locationAddress.value = `${loc.latitude.toFixed(6)}, ${loc.longitude.toFixed(6)}`
  } catch (err) {
    locationAddress.value = '定位失败（可继续提交）'
    currentLocation.value = { latitude: 0, longitude: 0 }
  }
}

// 提交巡检
const submitInspection = () => {
  if (!canSubmit.value) {
    uni.showToast({
      title: '请完成必填的拍照项',
      icon: 'none'
    })
    return
  }
  
  uni.showModal({
    title: '确认提交',
    content: '确定要提交本次巡检记录吗？提交后不可修改。',
    success: (res) => {
      if (res.confirm) {
        doSubmit()
      }
    }
  })
}

const doSubmit = async () => {
  submitting.value = true
  uni.showLoading({ title: '提交中...' })
  
  try {
    // 组装提交数据
    const submitData = {
      taskId: taskId.value,
      location: currentLocation.value,
      items: checkItems.value
        .filter(item => item.checked)
        .map(item => ({
          itemId: item.id,
          passed: true,
          photoUrl: item.photoUrl,
          remark: item.remark
        }))
    }
    
    await submitInspectionAPI(submitData)
    
    uni.hideLoading()
    uni.showToast({
      title: '提交成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (e) {
    uni.hideLoading()
    console.error('提交失败:', e)
    uni.showToast({
      title: '提交失败，请重试',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (currentPage.options?.id) {
    taskId.value = parseInt(currentPage.options.id)
  } else {
    taskId.value = 1 // 默认任务ID
  }
  
  // 加载任务
  loadTask()
  
  // 获取定位
  refreshLocation()
})
</script>

<style lang="scss" scoped>
.inspection-detail {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

.task-header {
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  padding: 30rpx;
  color: #fff;
}

.header-main {
  margin-bottom: 20rpx;
}

.type-badge {
  display: inline-flex;
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  margin-bottom: 12rpx;
}

.task-title {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  margin-bottom: 12rpx;
}

.task-meta {
  .meta-item {
    font-size: 26rpx;
    opacity: 0.9;
  }
}

.progress-info {
  background: rgba(255, 255, 255, 0.2);
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
}

.progress-text {
  font-size: 26rpx;
  margin-bottom: 12rpx;
  display: block;
}

.progress-bar {
  height: 12rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #fff;
  border-radius: 6rpx;
  transition: width 0.3s ease;
}

.location-info {
  display: flex;
  align-items: center;
  background: #fff;
  margin: 20rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.location-icon {
  font-size: 36rpx;
  margin-right: 16rpx;
}

.location-text {
  flex: 1;
}

.location-label {
  display: block;
  font-size: 24rpx;
  color: #909399;
}

.location-value {
  font-size: 26rpx;
  color: #303133;
}

.refresh-btn {
  font-size: 26rpx;
  color: #2979ff;
  padding: 8rpx 20rpx;
  
  &:active {
    opacity: 0.7;
  }
}

.check-list {
  margin: 0 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16rpx;
}

.check-item {
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  
  &.completed {
    border-left: 6rpx solid #19be6b;
  }
}

.item-header {
  display: flex;
  align-items: center;
  padding: 24rpx;
  
  &:active {
    background: #f5f5f5;
  }
}

.checkbox {
  width: 44rpx;
  height: 44rpx;
  border: 3rpx solid #dcdfe6;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
  flex-shrink: 0;
  
  &.checked {
    background: #19be6b;
    border-color: #19be6b;
    color: #fff;
    font-size: 24rpx;
  }
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.item-name {
  font-size: 28rpx;
  color: #303133;
}

.item-required {
  font-size: 22rpx;
  color: #fa3534;
  margin-top: 4rpx;
}

.photo-area {
  padding: 0 24rpx 24rpx;
}

.remark-area {
  padding: 0 24rpx 24rpx;
}

.remark-input {
  width: 100%;
  height: 72rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  padding: 0 20rpx;
  font-size: 26rpx;
}

.placeholder {
  color: #c0c4cc;
}

.bottom-action {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.08);
}

.action-info {
  flex: 1;
  font-size: 26rpx;
  color: #909399;
}

.submit-btn {
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  color: #fff;
  padding: 20rpx 60rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
  font-weight: 600;
  
  &.disabled {
    background: #c0c4cc;
  }
  
  &:active:not(.disabled) {
    transform: scale(0.98);
  }
}
</style>
