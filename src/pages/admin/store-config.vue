<template>
  <view class="store-config">
    <!-- 店铺信息 -->
    <view class="store-info">
      <view class="info-row">
        <text class="label">店铺名称</text>
        <input class="input" v-model="config.storeName" placeholder="请输入店铺名称" />
      </view>
      
      <view class="info-row">
        <text class="label">所属行业</text>
        <picker mode="selector" :range="industries" range-key="name" @change="onIndustryChange">
          <view class="picker">
            <text>{{ selectedIndustryName }}</text>
            <text class="arrow">▼</text>
          </view>
        </picker>
      </view>
      
      <view class="info-row">
        <text class="label">基础模板</text>
        <picker mode="selector" :range="availableTemplates" range-key="name" @change="onTemplateChange">
          <view class="picker">
            <text>{{ selectedTemplateName }}</text>
            <text class="arrow">▼</text>
          </view>
        </picker>
      </view>
    </view>
    
    <!-- 检查项配置 -->
    <view class="check-items-config">
      <view class="section-title">
        <text>检查项配置</text>
        <text class="hint">基于"{选中模板}"进行自定义</text>
      </view>
      
      <!-- 检查类别列表 -->
      <view class="categories-list">
        <view 
          class="category-section" 
          v-for="category in mergedCategories" 
          :key="category.id"
        >
          <view class="category-header">
            <view class="category-info">
              <text class="category-icon">{{ category.icon }}</text>
              <text class="category-name">{{ category.name }}</text>
            </view>
            <view class="add-custom-btn" @click="addCustomItem(category.id)">
              <text>+ 添加自定义项</text>
            </view>
          </view>
          
          <!-- 检查项列表 -->
          <view class="items-list">
            <view 
              class="item-row" 
              v-for="item in category.items" 
              :key="item.id"
              :class="{ 
                disabled: isItemDisabled(item.id),
                custom: item.isCustom
              }"
            >
              <view class="item-left">
                <view class="item-checkbox" @click="toggleItemDisabled(item.id)">
                  <text v-if="!isItemDisabled(item.id)">✓</text>
                </view>
                <view class="item-info">
                  <text class="item-name">{{ item.name }}</text>
                  <view class="item-tags">
                    <text class="tag photo" v-if="item.requirePhoto">需拍照</text>
                    <text class="tag required" v-if="item.required">必选</text>
                    <text class="tag custom" v-if="item.isCustom">自定义</text>
                    <text class="tag modified" v-if="item.isModified">已修改</text>
                  </view>
                </view>
              </view>
              
              <view class="item-actions">
                <view class="action-icon" @click="modifyItem(item)" v-if="!item.isCustom">
                  ✏️
                </view>
                <view class="action-icon" @click="deleteCustomItem(item)" v-if="item.isCustom">
                  🗑️
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 底部操作栏 -->
    <view class="bottom-action">
      <view class="stats-info">
        <text>已启用 {{ enabledItemsCount }} 项</text>
        <text style="margin-left: 20rpx">自定义 {{ customItemsCount }} 项</text>
      </view>
      <view class="save-btn" @click="saveConfig">
        <text>保存配置</text>
      </view>
    </view>
    
    <!-- 修改项弹窗 -->
    <view class="modal-mask" v-if="showModifyModal" @click="closeModifyModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">修改检查项</text>
          <text class="modal-close" @click="closeModifyModal">✕</text>
        </view>
        
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">检查项名称</text>
            <text class="form-value">{{ modifyingItem?.name }}</text>
          </view>
          
          <view class="form-item">
            <text class="form-label">是否需要拍照</text>
            <switch 
              :checked="modifyForm.requirePhoto" 
              @change="modifyForm.requirePhoto = $event.detail.value"
              color="#2979ff"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">备注说明</text>
            <textarea 
              class="form-textarea"
              v-model="modifyForm.note"
              placeholder="说明修改原因（可选）"
              placeholder-class="placeholder"
            ></textarea>
          </view>
        </view>
        
        <view class="modal-footer">
          <view class="btn cancel" @click="closeModifyModal">取消</view>
          <view class="btn confirm" @click="confirmModify">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  INDUSTRY_TYPES, 
  getTemplateList,
  getTemplateDetail
} from '@/api/template'

const storeId = ref(null)
const config = ref({
  storeId: null,
  storeName: '',
  industryId: 1,
  templateId: null,
  customItems: [],
  disabledItems: [],
  modifiedItems: []
})

const industries = INDUSTRY_TYPES
const templates = ref([])

// 加载模板列表
const loadTemplates = async () => {
  try {
    const data = await getTemplateList()
    templates.value = data.list || data || []
  } catch (e) {
    console.error('加载模板失败:', e)
  }
}


const showModifyModal = ref(false)
const modifyingItem = ref(null)
const modifyForm = ref({
  requirePhoto: false,
  note: ''
})

const availableTemplates = computed(() => {
  return templates.value.filter(t => t.industryId === config.value.industryId)
})

const selectedIndustryName = computed(() => {
  return industries.find(i => i.id === config.value.industryId)?.name || '请选择'
})

const selectedTemplateName = computed(() => {
  return templates.value.find(t => t.id === config.value.templateId)?.name || '请选择'
})

const currentTemplateDetail = ref(null)

const loadTemplateDetail = async (id) => {
  if (!id) return
  try {
    const data = await getTemplateDetail(id)
    currentTemplateDetail.value = data
  } catch (e) {
    console.error('加载模板详情失败:', e)
  }
}

const mergedCategories = computed(() => {
  if (!currentTemplateDetail.value) return []
  // 这里暂时直接返回模板详情的分类，以后再处理合并逻辑
  return currentTemplateDetail.value.categories || []
})


const enabledItemsCount = computed(() => {
  return mergedCategories.value.reduce((sum, cat) => {
    const enabled = cat.items.filter(item => !isItemDisabled(item.id))
    return sum + enabled.length
  }, 0)
})

const customItemsCount = computed(() => {
  return config.value.customItems.length
})

const onIndustryChange = (e) => {
  config.value.industryId = industries[e.detail.value].id
  // 重置模板选择
  const firstTemplate = availableTemplates.value[0]
  config.value.templateId = firstTemplate?.id || null
}

const onTemplateChange = (e) => {
  const selectedId = availableTemplates.value[e.detail.value].id
  config.value.templateId = selectedId
  loadTemplateDetail(selectedId)
}


const isItemDisabled = (itemId) => {
  return config.value.disabledItems.some(d => d.itemId === itemId)
}

const toggleItemDisabled = (itemId) => {
  const index = config.value.disabledItems.findIndex(d => d.itemId === itemId)
  if (index > -1) {
    config.value.disabledItems.splice(index, 1)
  } else {
    uni.showModal({
      title: '禁用检查项',
      editable: true,
      placeholderText: '请说明禁用原因',
      success: (res) => {
        if (res.confirm) {
          config.value.disabledItems.push({
            itemId,
            reason: res.content || '不适用'
          })
        }
      }
    })
  }
}

const modifyItem = (item) => {
  modifyingItem.value = item
  modifyForm.value = {
    requirePhoto: item.requirePhoto,
    note: item.note || ''
  }
  showModifyModal.value = true
}

const closeModifyModal = () => {
  showModifyModal.value = false
  modifyingItem.value = null
}

const confirmModify = () => {
  if (!modifyingItem.value) return
  
  const index = config.value.modifiedItems.findIndex(m => m.itemId === modifyingItem.value.id)
  const modifyData = {
    itemId: modifyingItem.value.id,
    requirePhoto: modifyForm.value.requirePhoto,
    note: modifyForm.value.note
  }
  
  if (index > -1) {
    config.value.modifiedItems[index] = modifyData
  } else {
    config.value.modifiedItems.push(modifyData)
  }
  
  closeModifyModal()
  uni.showToast({ title: '已修改', icon: 'success' })
}

const addCustomItem = (categoryId) => {
  uni.showModal({
    title: '添加自定义检查项',
    editable: true,
    placeholderText: '输入检查项名称',
    success: (res) => {
      if (res.confirm && res.content) {
        const customId = `custom_${Date.now()}`
        config.value.customItems.push({
          id: customId,
          categoryId,
          name: res.content,
          requirePhoto: true,
          required: true,
          isCustom: true
        })
        uni.showToast({ title: '已添加', icon: 'success' })
      }
    }
  })
}

const deleteCustomItem = (item) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除自定义项"${item.name}"吗？`,
    success: (res) => {
      if (res.confirm) {
        const index = config.value.customItems.findIndex(c => c.id === item.id)
        if (index > -1) {
          config.value.customItems.splice(index, 1)
          uni.showToast({ title: '已删除', icon: 'success' })
        }
      }
    }
  })
}

const saveConfig = () => {
  if (!config.value.storeName) {
    uni.showToast({ title: '请输入店铺名称', icon: 'none' })
    return
  }
  
  uni.showLoading({ title: '保存中...' })
  
  setTimeout(() => {
    uni.hideLoading()
    uni.showToast({ title: '保存成功', icon: 'success' })
    
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  }, 1000)
}

onMounted(async () => {
  await loadTemplates()
  
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (currentPage.options?.id) {
    storeId.value = parseInt(currentPage.options.id)
    // 这里以后可以加载已有的店铺配置
  } else if (config.value.templateId) {
    loadTemplateDetail(config.value.templateId)
  }
})
</script>

<style lang="scss" scoped>
.store-config {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

.store-info {
  background: #fff;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.info-row {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
  
  .label {
    width: 160rpx;
    font-size: 28rpx;
    color: #606266;
  }
  
  .input {
    flex: 1;
    font-size: 28rpx;
    color: #303133;
  }
  
  .picker {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 28rpx;
    color: #303133;
  }
  
  .arrow {
    font-size: 20rpx;
    color: #909399;
  }
}

.check-items-config {
  padding: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16rpx;
  
  .hint {
    display: block;
    font-size: 24rpx;
    font-weight: 400;
    color: #909399;
    margin-top: 8rpx;
  }
}

.category-section {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
}

.category-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
  background: linear-gradient(135deg, #f0f7ff, #e6f2ff);
  border-bottom: 1rpx solid #e6f2ff;
}

.category-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.category-icon {
  font-size: 32rpx;
}

.category-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
}

.add-custom-btn {
  font-size: 24rpx;
  color: #2979ff;
  padding: 8rpx 16rpx;
  border: 1rpx solid #2979ff;
  border-radius: 20rpx;
}

.items-list {
  padding: 0 24rpx;
}

.item-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
  
  &:last-child {
    border-bottom: none;
  }
  
  &.disabled {
    opacity: 0.5;
  }
  
  &.custom {
    background: #fffbf5;
  }
}

.item-left {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.item-checkbox {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid #dcdfe6;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  text {
    color: #19be6b;
    font-size: 24rpx;
    font-weight: 700;
  }
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 28rpx;
  color: #303133;
  display: block;
  margin-bottom: 8rpx;
}

.item-tags {
  display: flex;
  gap: 8rpx;
  flex-wrap: wrap;
}

.tag {
  font-size: 20rpx;
  padding: 2rpx 12rpx;
  border-radius: 12rpx;
  
  &.photo {
    background: #e6f7ff;
    color: #2979ff;
  }
  
  &.required {
    background: #fff0f0;
    color: #fa3534;
  }
  
  &.custom {
    background: #fff7e6;
    color: #ff9900;
  }
  
  &.modified {
    background: #f0f9ff;
    color: #19be6b;
  }
}

.item-actions {
  display: flex;
  gap: 16rpx;
}

.action-icon {
  font-size: 32rpx;
  padding: 8rpx;
}

.bottom-action {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.08);
}

.stats-info {
  flex: 1;
  font-size: 24rpx;
  color: #909399;
}

.save-btn {
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  color: #fff;
  padding: 20rpx 60rpx;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 600;
  
  &:active {
    opacity: 0.9;
  }
}

// 弹窗样式（与之前相同）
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
  max-width: 600rpx;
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

.modal-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #303133;
}

.modal-close {
  font-size: 36rpx;
  color: #909399;
  padding: 10rpx;
}

.modal-body {
  padding: 30rpx;
}

.form-item {
  margin-bottom: 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  font-size: 28rpx;
  color: #606266;
}

.form-value {
  font-size: 28rpx;
  color: #303133;
}

.form-textarea {
  width: 100%;
  min-height: 120rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  padding: 16rpx;
  font-size: 26rpx;
}

.placeholder {
  color: #c0c4cc;
}

.modal-footer {
  display: flex;
  border-top: 1rpx solid #f0f0f0;
}

.btn {
  flex: 1;
  text-align: center;
  padding: 28rpx;
  font-size: 30rpx;
  
  &.cancel {
    color: #909399;
  }
  
  &.confirm {
    color: #2979ff;
    font-weight: 600;
  }
  
  &:active {
    background: #f5f5f5;
  }
}
</style>
