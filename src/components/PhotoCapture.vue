<template>
  <view class="photo-capture">
    <view class="capture-area" @click="takePhoto" v-if="!imagePath">
      <view class="capture-icon">📷</view>
      <text class="capture-text">{{ required ? '必须拍照' : '点击拍照' }}</text>
      <text class="capture-hint" v-if="required">此项需要拍照验证</text>
    </view>
    
    <view class="preview-area" v-else>
      <image class="preview-image" :src="imagePath" mode="aspectFill" @click="previewImage" />
      <view class="image-info">
        <view class="info-row">
          <text class="info-icon">📍</text>
          <text class="info-text">{{ locationText }}</text>
        </view>
        <view class="info-row">
          <text class="info-icon">🕐</text>
          <text class="info-text">{{ captureTime }}</text>
        </view>
      </view>
      <view class="action-buttons">
        <view class="btn-retake" @click="takePhoto">
          <text>重拍</text>
        </view>
        <view class="btn-delete" @click="deletePhoto">
          <text>删除</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { takePhoto as capturePhoto, generateImageHash } from '@/utils/photo'
import { getCurrentLocation, formatLocation } from '@/utils/location'

const props = defineProps({
  required: {
    type: Boolean,
    default: false
  },
  modelValue: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'captured'])

const imagePath = ref(props.modelValue?.path || '')
const location = ref(null)
const captureTime = ref('')

const locationText = computed(() => {
  if (!location.value) return '定位中...'
  return formatLocation(location.value.latitude, location.value.longitude)
})

const takePhoto = async () => {
  try {
    uni.showLoading({ title: '拍照中...' })
    
    // 获取位置
    const loc = await getCurrentLocation()
    location.value = loc
    
    // 拍照
    const path = await capturePhoto()
    imagePath.value = path
    
    // 生成哈希
    const hash = await generateImageHash(path)
    
    // 记录时间
    const now = new Date()
    captureTime.value = formatTime(now)
    
    const photoData = {
      path,
      hash,
      time: now.toISOString(),
      location: loc
    }
    
    emit('update:modelValue', photoData)
    emit('captured', photoData)
    
    uni.hideLoading()
  } catch (err) {
    uni.hideLoading()
    console.error('拍照失败', err)
  }
}

const previewImage = () => {
  if (imagePath.value) {
    uni.previewImage({
      urls: [imagePath.value]
    })
  }
}

const deletePhoto = () => {
  uni.showModal({
    title: '提示',
    content: '确定要删除这张照片吗？',
    success: (res) => {
      if (res.confirm) {
        imagePath.value = ''
        location.value = null
        captureTime.value = ''
        emit('update:modelValue', null)
      }
    }
  })
}

const formatTime = (date) => {
  const d = new Date(date)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  return `${month}-${day} ${hour}:${minute}`
}
</script>

<style lang="scss" scoped>
.photo-capture {
  width: 100%;
}

.capture-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 240rpx;
  background: linear-gradient(135deg, #f5f7fa, #e4e7ed);
  border: 2rpx dashed #c0c4cc;
  border-radius: 12rpx;
  
  &:active {
    background: linear-gradient(135deg, #e4e7ed, #dcdfe6);
  }
}

.capture-icon {
  font-size: 60rpx;
  margin-bottom: 12rpx;
}

.capture-text {
  font-size: 28rpx;
  color: #606266;
  font-weight: 500;
}

.capture-hint {
  font-size: 22rpx;
  color: #fa3534;
  margin-top: 8rpx;
}

.preview-area {
  position: relative;
}

.preview-image {
  width: 100%;
  height: 300rpx;
  border-radius: 12rpx;
  object-fit: cover;
}

.image-info {
  background: rgba(0, 0, 0, 0.6);
  padding: 12rpx 16rpx;
  border-radius: 0 0 12rpx 12rpx;
  margin-top: -12rpx;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 4rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.info-icon {
  font-size: 20rpx;
}

.info-text {
  font-size: 22rpx;
  color: #fff;
}

.action-buttons {
  display: flex;
  gap: 16rpx;
  margin-top: 16rpx;
}

.btn-retake,
.btn-delete {
  flex: 1;
  text-align: center;
  padding: 16rpx;
  border-radius: 8rpx;
  font-size: 26rpx;
}

.btn-retake {
  background: #2979ff;
  color: #fff;
}

.btn-delete {
  background: #f0f0f0;
  color: #606266;
}
</style>
