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
              <view class="template-badge" :class="template.type">{{ template.type === 'system' ? '系统' : '自定义' }}</view>
            </view>
            <view class="card-actions">
              <view class="action-btn" @click.stop="copyTemplate(template)">复制</view>
              <view class="action-btn" @click.stop="editTemplate(template)" v-if="template.type === 'custom'">编辑</view>
              <view class="action-btn delete" @click.stop="deleteTemplate(template)" v-if="template.type === 'custom'">删除</view>
            </view>
          </view>
          
          <text class="template-desc">{{ template.description }}</text>
          
          <view class="template-stats">
            <view class="stat-item">
              <text class="stat-value">{{ template.itemCount || 0 }}</text>
              <text class="stat-label">检查项</text>
            </view>
            <view class="stat-item">
              <text class="stat-value">{{ template.usedCount || 0 }}</text>
              <text class="stat-label">已使用</text>
            </view>
          </view>
          
          <!-- 底部新增创建弹窗 -->
    <view class="modal-mask" v-if="showingCreateModal" @click="showingCreateModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">新建模板</text>
          <text class="modal-close" @click="showingCreateModal = false">✕</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">模板名称</text>
            <input class="form-input" v-model="createForm.name" placeholder="请输入模板名称" />
          </view>
          <view class="form-item">
            <text class="form-label">所属行业</text>
            <picker mode="selector" :range="INDUSTRY_TYPES" range-key="name" @change="onCreateIndustryChange">
              <view class="picker-trigger">
                <text>{{ selectedCreateIndustryName }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">模板描述</text>
            <textarea class="form-textarea" v-model="createForm.description" placeholder="请输入模板描述" />
          </view>
        </view>
        <view class="modal-footer">
          <view class="cancel-btn" @click="showingCreateModal = false">取消</view>
          <view class="confirm-btn" @click="confirmCreate">创建并配置</view>
        </view>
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
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { post } from '@/api/request'
import { getTemplateList, deleteTemplate as apiDeleteTemplate, INDUSTRY_TYPES } from '@/api/template'

const activeTab = ref('industry')
const selectedIndustry = ref(0)
const templates = ref([])
const storeConfigs = ref([]) // 待后面实现具体 API 后完善

const industries = [
  { id: 0, name: '全部', icon: '📋' },
  ...INDUSTRY_TYPES
]

// 加载模板数据
const loadTemplates = async () => {
  try {
    const data = await getTemplateList()
    templates.value = data.list || data || []
  } catch (e) {
    console.error('加载模板失败:', e)
  }
}

const filteredTemplates = computed(() => {
  if (selectedIndustry.value === 0) return templates.value
  return templates.value.filter(t => t.industryId === selectedIndustry.value)
})

const getTotalItems = (template) => {
  if (!template.checkCategories) return 0
  return template.checkCategories.reduce((sum, cat) => sum + (cat.items?.length || 0), 0)
}

const getIndustryName = (id) => {
  return INDUSTRY_TYPES.find(i => i.id === id)?.name || '未知'
}

const getTemplateName = (id) => {
  return templates.value.find(t => t.id === id)?.name || '未知'
}

const showingCreateModal = ref(false)
const createForm = ref({
  name: '',
  industryId: 1,
  description: ''
})

const selectedCreateIndustryName = computed(() => {
  return INDUSTRY_TYPES.find(i => i.id === createForm.value.industryId)?.name || '选择行业'
})

const showCreateModal = () => {
  showingCreateModal.value = true
}

const onCreateIndustryChange = (e) => {
  createForm.value.industryId = INDUSTRY_TYPES[e.detail.value].id
}

const confirmCreate = async () => {
  if (!createForm.value.name) {
    uni.showToast({ title: '请输入名称', icon: 'none' })
    return
  }
  try {
    const res = await post('/templates', createForm.value)
    uni.showToast({ title: '创建成功', icon: 'success' })
    showingCreateModal.value = false
    // 跳转到详情页进行分类和检查项配置
    setTimeout(() => {
      uni.navigateTo({ url: `/pages/admin/template-edit?id=${res.id}` })
    }, 1000)
  } catch (e) {
    uni.showToast({ title: e.message || '创建失败', icon: 'none' })
  }
}

const viewTemplate = (template) => {
  // 详情页可以共用编辑页，或者单独一个预览页
  uni.navigateTo({ url: `/pages/admin/template-edit?id=${template.id}&mode=view` })
}

const editTemplate = (template) => {
  uni.navigateTo({ url: `/pages/admin/template-edit?id=${template.id}` })
}

const copyTemplate = (template) => {
  uni.showModal({
    title: '复制模板',
    content: `确定要复制模板"${template.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await post(`/templates/${template.id}/copy`)
          uni.showToast({ title: '已复制', icon: 'success' })
          loadTemplates()
        } catch (e) {
          uni.showToast({ title: e.message || '复制失败', icon: 'none' })
        }
      }
    }
  })
}

const deleteTemplate = (template) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除模板"${template.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await apiDeleteTemplate(template.id)
          uni.showToast({ title: '已删除', icon: 'success' })
          loadTemplates()
        } catch (e) {
          uni.showToast({ title: e.message || '删除失败', icon: 'none' })
        }
      }
    }
  })
}


const goToStoreConfig = (storeId) => {
  const url = storeId ? `/pages/admin/store-config?id=${storeId}` : '/pages/admin/store-config'
  uni.navigateTo({ url })
}

onMounted(() => {
  loadTemplates()
})

onShow(() => {
  loadTemplates()
})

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
  
  &.system {
    background: #e6f7ff;
    color: #2979ff;
  }
  
  &.custom {
    background: #fdf2e9;
    color: #ff9900;
  }
}

// ... (existing action-btn styles)

/* Modal styles */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-content {
  width: 90%;
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.modal-title { font-size: 32rpx; font-weight: 600; }
.modal-close { font-size: 32rpx; color: #909399; }

.modal-body { padding: 30rpx; }

.form-item { margin-bottom: 24rpx; }
.form-label { display: block; font-size: 28rpx; color: #606266; margin-bottom: 12rpx; }
.form-input { 
  width: 100%; height: 80rpx; background: #f5f7fa; 
  border-radius: 8rpx; padding: 0 20rpx; font-size: 28rpx;
}
.form-textarea {
  width: 100%; height: 160rpx; background: #f5f7fa; 
  border-radius: 8rpx; padding: 20rpx; font-size: 28rpx;
}

.picker-trigger {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 80rpx;
  background: #f5f7fa;
  border-radius: 8rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
}

.modal-footer {
  display: flex;
  border-top: 1rpx solid #f0f0f0;
}

.cancel-btn, .confirm-btn {
  flex: 1;
  text-align: center;
  padding: 30rpx;
  font-size: 30rpx;
}

.cancel-btn { color: #909399; border-right: 1rpx solid #f0f0f0; }
.confirm-btn { color: #2979ff; font-weight: 600; }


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
