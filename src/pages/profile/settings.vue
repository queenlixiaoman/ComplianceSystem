<template>
  <view class="settings-page">
    <!-- 通知设置 -->
    <view class="settings-group">
      <view class="group-title">通知设置</view>
      <view class="settings-card">
        <view class="setting-item">
          <view class="setting-info">
            <text class="setting-name">任务提醒</text>
            <text class="setting-desc">新任务和即将到期任务提醒</text>
          </view>
          <switch 
            :checked="settings.taskReminder" 
            @change="toggleSetting('taskReminder')"
            color="#2979ff"
          />
        </view>
        
        <view class="setting-item">
          <view class="setting-info">
            <text class="setting-name">预警通知</text>
            <text class="setting-desc">风险预警消息推送</text>
          </view>
          <switch 
            :checked="settings.warningNotify" 
            @change="toggleSetting('warningNotify')"
            color="#2979ff"
          />
        </view>
        
        <view class="setting-item">
          <view class="setting-info">
            <text class="setting-name">每日汇总</text>
            <text class="setting-desc">每日巡检情况汇总推送</text>
          </view>
          <switch 
            :checked="settings.dailySummary" 
            @change="toggleSetting('dailySummary')"
            color="#2979ff"
          />
        </view>
      </view>
    </view>
    
    <!-- 巡检设置 -->
    <view class="settings-group">
      <view class="group-title">巡检设置</view>
      <view class="settings-card">
        <view class="setting-item" @click="showPhotoquality">
          <view class="setting-info">
            <text class="setting-name">照片质量</text>
            <text class="setting-desc">调整巡检照片压缩质量</text>
          </view>
          <view class="setting-value">
            <text>{{ photoQualityText }}</text>
            <text class="arrow">→</text>
          </view>
        </view>
        
        <view class="setting-item">
          <view class="setting-info">
            <text class="setting-name">自动定位</text>
            <text class="setting-desc">巡检时自动获取GPS位置</text>
          </view>
          <switch 
            :checked="settings.autoLocation" 
            @change="toggleSetting('autoLocation')"
            color="#2979ff"
          />
        </view>
        
        <view class="setting-item">
          <view class="setting-info">
            <text class="setting-name">照片水印</text>
            <text class="setting-desc">在照片上显示时间地点水印</text>
          </view>
          <switch 
            :checked="settings.photoWatermark" 
            @change="toggleSetting('photoWatermark')"
            color="#2979ff"
          />
        </view>
      </view>
    </view>
    
    <!-- 数据设置 -->
    <view class="settings-group">
      <view class="group-title">数据与存储</view>
      <view class="settings-card">
        <view class="setting-item" @click="clearCache">
          <view class="setting-info">
            <text class="setting-name">清理缓存</text>
            <text class="setting-desc">清理本地缓存数据</text>
          </view>
          <view class="setting-value">
            <text>{{ cacheSize }}</text>
            <text class="arrow">→</text>
          </view>
        </view>
        
        <view class="setting-item" @click="exportData">
          <view class="setting-info">
            <text class="setting-name">数据导出</text>
            <text class="setting-desc">导出我的巡检数据</text>
          </view>
          <view class="setting-value">
            <text class="arrow">→</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 其他设置 -->
    <view class="settings-group">
      <view class="group-title">其他</view>
      <view class="settings-card">
        <view class="setting-item" @click="checkUpdate">
          <view class="setting-info">
            <text class="setting-name">检查更新</text>
            <text class="setting-desc">当前版本 v1.0.0</text>
          </view>
          <view class="setting-value">
            <text class="arrow">→</text>
          </view>
        </view>
        
        <view class="setting-item" @click="showPrivacy">
          <view class="setting-info">
            <text class="setting-name">隐私政策</text>
            <text class="setting-desc">查看隐私政策协议</text>
          </view>
          <view class="setting-value">
            <text class="arrow">→</text>
          </view>
        </view>
        
        <view class="setting-item" @click="showTerms">
          <view class="setting-info">
            <text class="setting-name">用户协议</text>
            <text class="setting-desc">查看用户服务协议</text>
          </view>
          <view class="setting-value">
            <text class="arrow">→</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'

const settings = ref({
  taskReminder: true,
  warningNotify: true,
  dailySummary: false,
  autoLocation: true,
  photoWatermark: true,
  photoQuality: 'high' // low, medium, high
})

const cacheSize = ref('12.5 MB')

const photoQualityText = computed(() => {
  const map = {
    low: '低质量',
    medium: '中等',
    high: '高质量'
  }
  return map[settings.value.photoQuality]
})

const toggleSetting = (key) => {
  settings.value[key] = !settings.value[key]
  uni.showToast({
    title: '已保存',
    icon: 'success'
  })
}

const showPhotoquality = () => {
  uni.showActionSheet({
    itemList: ['低质量（更省流量）', '中等质量', '高质量（推荐）'],
    success: (res) => {
      const qualities = ['low', 'medium', 'high']
      settings.value.photoQuality = qualities[res.tapIndex]
      uni.showToast({ title: '已保存', icon: 'success' })
    }
  })
}

const clearCache = () => {
  uni.showModal({
    title: '清理缓存',
    content: `确定要清理 ${cacheSize.value} 的缓存数据吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '清理中...' })
        setTimeout(() => {
          uni.hideLoading()
          cacheSize.value = '0 B'
          uni.showToast({ title: '清理完成', icon: 'success' })
        }, 1000)
      }
    }
  })
}

const exportData = () => {
  uni.showToast({
    title: '数据导出功能开发中',
    icon: 'none'
  })
}

const checkUpdate = () => {
  uni.showLoading({ title: '检查中...' })
  setTimeout(() => {
    uni.hideLoading()
    uni.showToast({
      title: '已是最新版本',
      icon: 'success'
    })
  }, 1000)
}

const showPrivacy = () => {
  uni.showModal({
    title: '隐私政策',
    content: '我们重视您的隐私保护，详细政策请访问官网查看。',
    showCancel: false
  })
}

const showTerms = () => {
  uni.showModal({
    title: '用户协议',
    content: '使用本服务即表示您同意我们的服务条款，详情请访问官网。',
    showCancel: false
  })
}
</script>

<style lang="scss" scoped>
.settings-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.settings-group {
  padding: 20rpx 20rpx 0;
}

.group-title {
  font-size: 26rpx;
  color: #909399;
  margin-bottom: 12rpx;
  padding-left: 8rpx;
}

.settings-card {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.setting-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    background: #fafafa;
  }
}

.setting-info {
  flex: 1;
}

.setting-name {
  font-size: 30rpx;
  color: #303133;
  display: block;
  margin-bottom: 4rpx;
}

.setting-desc {
  font-size: 24rpx;
  color: #909399;
}

.setting-value {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #909399;
}

.arrow {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: #c0c4cc;
}
</style>
