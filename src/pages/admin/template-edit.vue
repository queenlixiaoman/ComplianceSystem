<template>
  <view class="edit-page">
    <!-- 头部 -->
    <view class="page-header">
      <view class="header-left" @click="goBack">
        <text class="back-icon">←</text>
        <text class="header-title">{{ isViewMode ? '查看模板' : (id ? '编辑模板' : '创建模板') }}</text>
      </view>
      <view class="header-right" v-if="!isViewMode">
        <view class="save-btn" @click="saveTemplate">保存</view>
      </view>
    </view>

    <!-- 基本信息 -->
    <view class="section info-section">
      <view class="form-item">
        <view class="label">模板名称</view>
        <input 
          class="input" 
          v-model="template.name" 
          placeholder="如：每日消防安全检查" 
          :disabled="isViewMode"
        />
      </view>
      <view class="form-item">
        <view class="label">模板描述</view>
        <textarea 
          class="textarea" 
          v-model="template.description" 
          placeholder="简要说明该模板的作用..." 
          :disabled="isViewMode"
        />
      </view>
    </view>

    <!-- 分类列表 -->
    <view class="categories-list">
      <view 
        class="category-card" 
        v-for="(cat, catIndex) in template.categories" 
        :key="catIndex"
      >
        <view class="card-header">
          <view class="cat-info">
            <text class="cat-icon">{{ cat.icon || '📋' }}</text>
            <input 
              class="cat-name-input" 
              v-model="cat.name" 
              placeholder="分类名称 (如：消防安全)" 
              :disabled="isViewMode"
            />
          </view>
          <view class="cat-actions" v-if="!isViewMode">
            <text class="cat-del" @click="removeCategory(catIndex)">删除</text>
          </view>
        </view>

        <!-- 检查项列表 -->
        <view class="items-list">
          <view 
            class="item-row" 
            v-for="(item, itemIndex) in cat.items" 
            :key="itemIndex"
          >
            <view class="item-main">
              <input 
                class="item-name-input" 
                v-model="item.name" 
                placeholder="检查项名称 (如：灭火器压力正常)" 
                :disabled="isViewMode"
              />
              <view class="item-config">
                <view class="config-chip" :class="{ active: item.requirePhoto }" @click="toggleItemConfig(item, 'requirePhoto')">
                  📷 需拍照
                </view>
                <view class="config-chip" :class="{ active: item.required }" @click="toggleItemConfig(item, 'required')">
                  * 必填
                </view>
              </view>
            </view>
            <view class="item-del" v-if="!isViewMode" @click="removeItem(catIndex, itemIndex)">✕</view>
          </view>
          
          <view class="add-item-btn" v-if="!isViewMode" @click="addItem(catIndex)">
            <text>+ 添加检查项</text>
          </view>
        </view>
      </view>

      <view class="add-cat-btn" v-if="!isViewMode" @click="addCategory">
        <text>+ 添加分类</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { get, post, put } from '@/api/request'

const id = ref(null)
const isViewMode = ref(false)
const template = ref({
  name: '',
  description: '',
  categories: [
    {
      name: '检查项目',
      icon: '📋',
      items: [
        { name: '', requirePhoto: false, required: true }
      ]
    }
  ]
})

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage.options
  
  if (options.id) {
    id.value = Number(options.id)
    loadTemplateDetail()
  }
  if (options.mode === 'view') {
    isViewMode.value = true
  }
})

const loadTemplateDetail = async () => {
  try {
    const data = await get(`/templates/${id.value}`)
    template.value = data
  } catch (e) {
    console.error('加载详情失败:', e)
  }
}

const addCategory = () => {
  template.value.categories.push({
    name: '',
    icon: '📋',
    items: [{ name: '', requirePhoto: false, required: true }]
  })
}

const removeCategory = (index) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除该分类及其下的所有检查项吗？',
    success: (res) => {
      if (res.confirm) {
        template.value.categories.splice(index, 1)
      }
    }
  })
}

const addItem = (catIndex) => {
  template.value.categories[catIndex].items.push({
    name: '',
    requirePhoto: false,
    required: true
  })
}

const removeItem = (catIndex, itemIndex) => {
  template.value.categories[catIndex].items.splice(itemIndex, 1)
}

const toggleItemConfig = (item, key) => {
  if (isViewMode.value) return
  item[key] = !item[key]
}

const saveTemplate = async () => {
  if (!template.value.name) {
    uni.showToast({ title: '请输入名称', icon: 'none' })
    return
  }
  
  // 简单验证
  for (const cat of template.value.categories) {
    if (!cat.name) {
      uni.showToast({ title: '分类名称不能为空', icon: 'none' })
      return
    }
    if (cat.items.length === 0) {
      uni.showToast({ title: `分类[${cat.name}]下必须包含检查项`, icon: 'none' })
      return
    }
    if (cat.items.some(i => !i.name)) {
      uni.showToast({ title: '检查项名称不能为空', icon: 'none' })
      return
    }
  }

  try {
    if (id.value) {
      await put(`/templates/${id.value}`, template.value)
      uni.showToast({ title: '保存成功', icon: 'success' })
    } else {
      await post('/templates', template.value)
      uni.showToast({ title: '创建成功', icon: 'success' })
    }
    setTimeout(() => uni.navigateBack(), 1500)
  } catch (e) {
    uni.showToast({ title: e.message || '保存失败', icon: 'none' })
  }
}

const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.edit-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 60rpx;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 40rpx 30rpx;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 100;
  
  .header-left {
    display: flex;
    align-items: center;
    gap: 20rpx;
  }
  
  .back-icon {
    font-size: 40rpx;
    color: #303133;
  }
  
  .header-title {
    font-size: 34rpx;
    font-weight: 600;
    color: #303133;
  }
  
  .save-btn {
    background: #2979ff;
    color: #fff;
    padding: 12rpx 32rpx;
    border-radius: 30rpx;
    font-size: 28rpx;
    font-weight: 600;
  }
}

.section {
  background: #fff;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 16rpx;
}

.form-item {
  margin-bottom: 30rpx;
  &:last-child { margin-bottom: 0; }
  
  .label {
    font-size: 26rpx;
    color: #909399;
    margin-bottom: 16rpx;
  }
  
  .input {
    font-size: 30rpx;
    color: #303133;
    height: 80rpx;
    border-bottom: 1rpx solid #f0f0f0;
  }
  
  .textarea {
    font-size: 28rpx;
    color: #303133;
    width: 100%;
    height: 120rpx;
    background: #f9f9f9;
    padding: 20rpx;
    border-radius: 8rpx;
  }
}

.category-card {
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.04);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 30rpx;
  background: #f0f7ff;
  border-bottom: 1rpx solid #e1f0ff;
  
  .cat-info {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 16rpx;
  }
  
  .cat-icon { font-size: 32rpx; }
  
  .cat-name-input {
    font-size: 28rpx;
    font-weight: 600;
    color: #2979ff;
  }
  
  .cat-del {
    font-size: 24rpx;
    color: #fa3534;
  }
}

.items-list {
  padding: 10rpx 0;
}

.item-row {
  display: flex;
  align-items: flex-start;
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #f8f8f8;
  gap: 20rpx;
  
  &:last-child { border-bottom: none; }
  
  .item-main {
    flex: 1;
  }
  
  .item-name-input {
    font-size: 28rpx;
    color: #303133;
    margin-bottom: 12rpx;
  }
  
  .item-config {
    display: flex;
    gap: 16rpx;
  }
  
  .config-chip {
    font-size: 22rpx;
    color: #909399;
    padding: 4rpx 16rpx;
    background: #f5f5f5;
    border-radius: 20rpx;
    
    &.active {
      background: #e6f7ff;
      color: #2979ff;
    }
  }
  
  .item-del {
    font-size: 32rpx;
    color: #c0c4cc;
    padding: 10rpx;
  }
}

.add-item-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24rpx;
  color: #2979ff;
  font-size: 26rpx;
  background: #fafafa;
}

.add-cat-btn {
  margin: 40rpx 20rpx;
  height: 100rpx;
  border: 2rpx dashed #dcdfe6;
  border-radius: 16rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #909399;
  font-size: 28rpx;
  background: #fff;
}
</style>
