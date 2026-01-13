<template>
  <view class="tasks-config">
    <!-- 标题栏 -->
    <view class="page-header">
      <text class="header-title">任务配置</text>
      <view class="add-btn" @click="showAddModal">
        <text>+ 新增任务</text>
      </view>
    </view>
    
    <!-- 任务类型筛选 -->
    <view class="type-tabs">
      <view 
        class="type-tab" 
        v-for="type in taskTypes" 
        :key="type.id"
        :class="{ active: activeType === type.id }"
        @click="setActiveType(type.id)"
      >
        <text class="type-icon">{{ type.icon }}</text>
        <text class="type-name">{{ type.name }}</text>
      </view>
    </view>
    
    <!-- 任务列表 -->
    <view class="task-list">
      <view 
        class="task-item" 
        v-for="task in filteredTasks" 
        :key="task.id"
      >
        <view class="task-main" @click="editTask(task)">
          <view class="task-info">
            <text class="task-name">{{ task.name }}</text>
            <view class="task-meta">
              <text class="meta-item">{{ task.frequency }}</text>
              <text class="meta-item">{{ task.checkItemCount }} 个检查项</text>
            </view>
          </view>
          <view class="task-status" :class="task.enabled ? 'enabled' : 'disabled'">
            {{ task.enabled ? '启用' : '停用' }}
          </view>
        </view>
        
        <view class="task-actions">
          <view class="action-btn edit" @click="editTask(task)">
            编辑
          </view>
          <view class="action-btn" @click="toggleTask(task)">
            {{ task.enabled ? '停用' : '启用' }}
          </view>
          <view class="action-btn delete" @click="deleteTask(task)">
            删除
          </view>
        </view>
      </view>
    </view>
    
    <!-- 新增/编辑弹窗 -->
    <view class="modal-mask" v-if="showModal" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ isEdit ? '编辑任务' : '新增任务' }}</text>
          <text class="modal-close" @click="closeModal">✕</text>
        </view>
        
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">任务名称</text>
            <input 
              class="form-input"
              v-model="formData.name"
              placeholder="请输入任务名称"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">任务类型</text>
            <picker mode="selector" :range="typeOptions" range-key="name" @change="onFormTypeChange">
              <view class="form-picker">
                <text>{{ formTypeName }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
          
          <view class="form-item">
            <text class="form-label">检查频率</text>
            <picker mode="selector" :range="frequencyOptions" @change="onFrequencyChange">
              <view class="form-picker">
                <text>{{ formData.frequency }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
          
          <view class="form-item">
            <text class="form-label">检查项数量</text>
            <input 
              class="form-input"
              type="number"
              v-model="formData.checkItemCount"
              placeholder="请输入检查项数量"
            />
          </view>
        </view>
        
        <view class="modal-footer">
          <view class="btn cancel" @click="closeModal">取消</view>
          <view class="btn confirm" @click="saveTask">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { TASK_TYPES } from '@/api/inspection'

const taskTypes = TASK_TYPES
const activeType = ref(1)

const typeOptions = TASK_TYPES
const frequencyOptions = ['每日', '每周', '每月', '每季度']

const tasks = ref([
  { id: 1, name: '消防设施日检', type: 1, frequency: '每日', checkItemCount: 5, enabled: true },
  { id: 2, name: '消防通道检查', type: 1, frequency: '每周', checkItemCount: 3, enabled: true },
  { id: 3, name: '厨房卫生检查', type: 2, frequency: '每日', checkItemCount: 8, enabled: true },
  { id: 4, name: '食品留样检查', type: 2, frequency: '每日', checkItemCount: 4, enabled: true },
  { id: 5, name: '电梯安全巡检', type: 3, frequency: '每周', checkItemCount: 6, enabled: true },
  { id: 6, name: '公共区域清洁', type: 4, frequency: '每日', checkItemCount: 5, enabled: false }
])

const showModal = ref(false)
const isEdit = ref(false)
const formData = ref({
  id: null,
  name: '',
  type: 1,
  frequency: '每日',
  checkItemCount: 5,
  enabled: true
})

const filteredTasks = computed(() => {
  return tasks.value.filter(t => t.type === activeType.value)
})

const formTypeName = computed(() => {
  const type = typeOptions.find(t => t.id === formData.value.type)
  return type?.name || '请选择'
})

const setActiveType = (type) => {
  activeType.value = type
}

const showAddModal = () => {
  isEdit.value = false
  formData.value = {
    id: null,
    name: '',
    type: activeType.value,
    frequency: '每日',
    checkItemCount: 5,
    enabled: true
  }
  showModal.value = true
}

const editTask = (task) => {
  isEdit.value = true
  formData.value = { ...task }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const onFormTypeChange = (e) => {
  formData.value.type = typeOptions[e.detail.value].id
}

const onFrequencyChange = (e) => {
  formData.value.frequency = frequencyOptions[e.detail.value]
}

const saveTask = () => {
  if (!formData.value.name.trim()) {
    uni.showToast({ title: '请输入任务名称', icon: 'none' })
    return
  }
  
  if (isEdit.value) {
    const index = tasks.value.findIndex(t => t.id === formData.value.id)
    if (index > -1) {
      tasks.value[index] = { ...formData.value }
    }
  } else {
    const newId = Math.max(...tasks.value.map(t => t.id)) + 1
    tasks.value.push({ ...formData.value, id: newId })
  }
  
  closeModal()
  uni.showToast({ title: '保存成功', icon: 'success' })
}

const toggleTask = (task) => {
  task.enabled = !task.enabled
  uni.showToast({
    title: task.enabled ? '已启用' : '已停用',
    icon: 'success'
  })
}

const deleteTask = (task) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除任务"${task.name}"吗？`,
    success: (res) => {
      if (res.confirm) {
        const index = tasks.value.findIndex(t => t.id === task.id)
        if (index > -1) {
          tasks.value.splice(index, 1)
          uni.showToast({ title: '已删除', icon: 'success' })
        }
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.tasks-config {
  min-height: 100vh;
  background: #f5f5f5;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  background: #fff;
}

.header-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #303133;
}

.add-btn {
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  color: #fff;
  padding: 16rpx 32rpx;
  border-radius: 32rpx;
  font-size: 28rpx;
  
  &:active {
    opacity: 0.9;
  }
}

.type-tabs {
  display: flex;
  padding: 20rpx;
  gap: 16rpx;
  background: #fff;
  margin-top: 2rpx;
  overflow-x: auto;
}

.type-tab {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #f5f5f5;
  border-radius: 24rpx;
  flex-shrink: 0;
  
  &.active {
    background: linear-gradient(135deg, #2979ff, #5c9bff);
    
    .type-name {
      color: #fff;
    }
  }
}

.type-icon {
  font-size: 28rpx;
  margin-right: 8rpx;
}

.type-name {
  font-size: 26rpx;
  color: #606266;
}

.task-list {
  padding: 20rpx;
}

.task-item {
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.task-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx;
  
  &:active {
    background: #fafafa;
  }
}

.task-info {
  flex: 1;
}

.task-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  display: block;
  margin-bottom: 8rpx;
}

.task-meta {
  display: flex;
  gap: 20rpx;
}

.meta-item {
  font-size: 24rpx;
  color: #909399;
}

.task-status {
  font-size: 24rpx;
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
  
  &.enabled {
    background: #e8f8ef;
    color: #19be6b;
  }
  
  &.disabled {
    background: #f0f0f0;
    color: #909399;
  }
}

.task-actions {
  display: flex;
  border-top: 1rpx solid #f0f0f0;
}

.action-btn {
  flex: 1;
  text-align: center;
  padding: 20rpx;
  font-size: 26rpx;
  color: #606266;
  border-right: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-right: none;
  }
  
  &.edit {
    color: #2979ff;
  }
  
  &.delete {
    color: #fa3534;
  }
  
  &:active {
    background: #f5f5f5;
  }
}

// 弹窗样式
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
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #606266;
  margin-bottom: 12rpx;
}

.form-input {
  width: 100%;
  height: 80rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
}

.form-picker {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 80rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  color: #303133;
}

.arrow {
  font-size: 20rpx;
  color: #909399;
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
