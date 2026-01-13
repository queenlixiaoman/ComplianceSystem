<template>
  <view class="templates-page">
    <!-- 顶部标签栏 -->
    <view class="tabs-bar">
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'industry' }"
        @click="activeTab = 'industry'"
      >
        <text>行业模板</text>
      </view>
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'custom' }"
        @click="activeTab = 'custom'"
      >
        <text>店铺配置</text>
      </view>
    </view>
    
    <!-- 行业模板列表 -->
    <view class="template-list" v-if="activeTab === 'industry'">
      <view class="section-header">
        <text class="section-title">选择行业</text>
        <view class="add-btn" @click="showCreateModal">
          <text>+ 新建模板</text>
        </view>
      </view>
      
      <!-- 行业筛选 -->
      <scroll-view class="industry-scroll" scroll-x>
        <view class="industry-tabs">
          <view 
            class="industry-tab" 
            :class="{ active: selectedIndustry === industry.id }"
            v-for="industry in industries" 
            :key="industry.id"
            @click="selectedIndustry = industry.id"
          >
            <text class="industry-icon">{{ industry.icon }}</text>
            <text class="industry-name">{{ industry.name }}</text>
          </view>
        </view>
      </scroll-view>
      
      <!-- 模板卡片列表 -->
      <view class="template-cards">
        <view 
          class="template-card" 
          v-for="template in filteredTemplates" 
          :key="template.id"
          @click="viewTemplate(template)"
        >
          <view class="card-header">
            <view class="template-info">
              <text class="template-name">{{ template.name }}</text>
              <view class="template-badge default" v-if="template.isDefault">默认</view>
            </view>
            <view class="card-actions">
              <view class="action-btn" @click.stop="editTemplate(template)">编辑</view>
              <view class="action-btn delete" @click.stop="deleteTemplate(template)" v-if="!template.isDefault">删除</view>
            </view>
          </view>
          
          <text class="template-desc">{{ template.description }}</text>
          
          <view class="template-stats">
            <view class="stat-item">
              <text class="stat-value">{{ template.checkCategories.length }}</text>
              <text class="stat-label">检查类别</text>
            </view>
            <view class="stat-item">
              <text class="stat-value">{{ getTotalItems(template) }}</text>
              <text class="stat-label">检查项</text>
            </view>
          </view>
          
          <!-- 检查类别预览 -->
          <view class="categories-preview">
            <view class="category-tag" v-for="cat in template.checkCategories.slice(0, 3)" :key="cat.id">
              {{ cat.icon }} {{ cat.name }}
            </view>
            <view class="category-more" v-if="template.checkCategories.length > 3">
              +{{ template.checkCategories.length - 3 }}
            </view>
          </view>
        </view>
        
        <view class="empty-state" v-if="!filteredTemplates.length">
          <text class="empty-icon">📋</text>
          <text class="empty-text">该行业暂无模板</text>
        </view>
      </view>
    </view>
    
    <!-- 店铺配置列表 -->
    <view class="store-list" v-if="activeTab === 'custom'">
      <view class="section-header">
        <text class="section-title">店铺配置管理</text>
        <view class="add-btn" @click="goToStoreConfig(null)">
          <text>+ 新增店铺</text>
        </view>
      </view>
      
      <view class="store-cards">
        <view 
          class="store-card" 
          v-for="config in storeConfigs" 
          :key="config.storeId"
          @click="goToStoreConfig(config.storeId)"
        >
          <view class="store-header">
            <text class="store-name">{{ config.storeName }}</text>
            <view class="store-badge">{{ getIndustryName(config.industryId) }}</view>
          </view>
          
          <view class="store-template">
            <text class="label">基础模板：</text>
            <text class="value">{{ getTemplateName(config.templateId) }}</text>
          </view>
          
          <view class="store-custom">
            <view class="custom-info">
              <text class="custom-count">{{ config.customItems.length }}</text>
              <text class="custom-label">自定义检查项</text>
            </view>
            <view class="custom-info">
              <text class="custom-count">{{ config.disabledItems.length }}</text>
              <text class="custom-label">已禁用项</text>
            </view>
            <view class="custom-info">
              <text class="custom-count">{{ config.modifiedItems.length }}</text>
              <text class="custom-label">已修改项</text>
            </view>
          </view>
          
          <view class="card-footer">
            <text class="arrow">查看配置 →</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { mockIndustryTemplates, INDUSTRY_TYPES, mockStoreConfigs } from '@/api/template'

const activeTab = ref('industry')
const selectedIndustry = ref(0)

const industries = [
  { id: 0, name: '全部', icon: '📋' },
  ...INDUSTRY_TYPES
]

const templates = ref(mockIndustryTemplates)
const storeConfigs = ref(mockStoreConfigs)

const filteredTemplates = computed(() => {
  if (selectedIndustry.value === 0) return templates.value
  return templates.value.filter(t => t.industryId === selectedIndustry.value)
})

const getTotalItems = (template) => {
  return template.checkCategories.reduce((sum, cat) => sum + cat.items.length, 0)
}

const getIndustryName = (id) => {
  return INDUSTRY_TYPES.find(i => i.id === id)?.name || '未知'
}

const getTemplateName = (id) => {
  return templates.value.find(t => t.id === id)?.name || '未知'
}

const showCreateModal = () => {
  uni.showToast({ title: '创建模板功能开发中', icon: 'none' })
}

const viewTemplate = (template) => {
  uni.showToast({ title: `查看模板：${template.name}`, icon: 'none' })
}

const editTemplate = (template) => {
  uni.showToast({ title: `编辑模板：${template.name}`, icon: 'none' })
}

const deleteTemplate = (template) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除模板"${template.name}"吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    }
  })
}

const goToStoreConfig = (storeId) => {
  const url = storeId ? `/pages/admin/store-config?id=${storeId}` : '/pages/admin/store-config'
  uni.navigateTo({ url })
}
</script>

<style lang="scss" scoped>
.templates-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.tabs-bar {
  display: flex;
  background: #fff;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 28rpx 0;
  font-size: 30rpx;
  color: #606266;
  position: relative;
  
  &.active {
    color: #2979ff;
    font-weight: 600;
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60rpx;
      height: 4rpx;
      background: #2979ff;
      border-radius: 2rpx;
    }
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #303133;
}

.add-btn {
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  color: #fff;
  padding: 12rpx 24rpx;
  border-radius: 24rpx;
  font-size: 26rpx;
  
  &:active {
    opacity: 0.9;
  }
}

.industry-scroll {
  width: 100%;
  background: #fff;
}

.industry-tabs {
  display: flex;
  padding: 16rpx 20rpx;
  gap: 16rpx;
  white-space: nowrap;
}

.industry-tab {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #f5f5f5;
  border-radius: 16rpx;
  flex-shrink: 0;
  
  &.active {
    background: linear-gradient(135deg, #2979ff, #5c9bff);
    
    .industry-name {
      color: #fff;
    }
  }
}

.industry-icon {
  font-size: 32rpx;
  margin-bottom: 8rpx;
}

.industry-name {
  font-size: 24rpx;
  color: #606266;
}

.template-cards,
.store-cards {
  padding: 20rpx;
}

.template-card,
.store-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
  
  &:active {
    background: #fafafa;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12rpx;
}

.template-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.template-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #303133;
}

.template-badge {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  
  &.default {
    background: #e6f7ff;
    color: #2979ff;
  }
}

.card-actions {
  display: flex;
  gap: 16rpx;
}

.action-btn {
  font-size: 26rpx;
  color: #2979ff;
  padding: 8rpx 16rpx;
  
  &.delete {
    color: #fa3534;
  }
}

.template-desc {
  font-size: 26rpx;
  color: #909399;
  line-height: 1.6;
  margin-bottom: 16rpx;
}

.template-stats {
  display: flex;
  gap: 40rpx;
  margin-bottom: 16rpx;
  padding: 16rpx 0;
  border-top: 1rpx solid #f0f0f0;
  border-bottom: 1rpx solid #f0f0f0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 36rpx;
  font-weight: 700;
  color: #2979ff;
}

.stat-label {
  font-size: 22rpx;
  color: #909399;
  margin-top: 4rpx;
}

.categories-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.category-tag {
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  background: #f0f0f0;
  border-radius: 16rpx;
  color: #606266;
}

.category-more {
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  color: #909399;
}

.store-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.store-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #303133;
}

.store-badge {
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  background: #e6f7ff;
  color: #2979ff;
  border-radius: 16rpx;
}

.store-template {
  margin-bottom: 16rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
  
  .label {
    font-size: 26rpx;
    color: #909399;
  }
  
  .value {
    font-size: 26rpx;
    color: #303133;
    margin-left: 8rpx;
  }
}

.store-custom {
  display: flex;
  gap: 32rpx;
  margin-bottom: 16rpx;
}

.custom-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.custom-count {
  font-size: 32rpx;
  font-weight: 700;
  color: #2979ff;
}

.custom-label {
  font-size: 22rpx;
  color: #909399;
  margin-top: 4rpx;
}

.card-footer {
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.arrow {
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
