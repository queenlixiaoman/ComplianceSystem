<template>
  <view class="task-page">
    <!-- 头部 -->
    <view class="page-header">
      <text class="header-title">任务配置</text>
      <view class="add-btn" @click="showAddModal = true">+ 新建任务</view>
    </view>
    
    <!-- 任务列表 -->
    <view class="task-list">
      <view class="task-card" v-for="task in tasks" :key="task.id">
        <view class="task-main">
          <view class="task-header">
            <text class="task-name">{{ task.name }}</text>
            <view class="status-tag" :class="task.enabled ? 'active' : 'inactive'">
              {{ task.enabled ? '启用中' : '已停用' }}
            </view>
          </view>
          <view class="task-info">
            <text class="info-item">📋 {{ task.templateName }}</text>
            <text class="info-item">🏪 {{ task.storeName || '全部门店' }}</text>
            <text class="info-item">🔄 {{ task.cycleName }}</text>
          </view>
        </view>
        <view class="task-actions">
          <switch :checked="task.enabled" @change="toggleTask(task)" />
        </view>
      </view>
      
      <view class="empty-state" v-if="!tasks.length">
        <text class="empty-icon">📅</text>
        <text class="empty-text">暂无任务配置</text>
      </view>
    </view>
    
    <!-- 添加弹窗 -->
    <view class="modal-mask" v-if="showAddModal" @click="showAddModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">新建任务</text>
          <text class="modal-close" @click="showAddModal = false">✕</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">任务名称</text>
            <input class="form-input" v-model="form.name" placeholder="请输入任务名称" />
          </view>
          <view class="form-item">
            <text class="form-label">检查模板</text>
            <picker mode="selector" :range="templates" range-key="name" @change="onTemplateChange">
              <view class="picker-trigger">
                <text>{{ selectedTemplateName }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">执行周期</text>
            <picker mode="selector" :range="cycles" range-key="name" @change="onCycleChange">
              <view class="picker-trigger">
                <text>{{ selectedCycleName }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="modal-footer">
          <view class="cancel-btn" @click="showAddModal = false">取消</view>
          <view class="confirm-btn" @click="saveTask">创建</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const tasks = ref([])
const showAddModal = ref(false)
const form = ref({
  name: '',
  templateId: null,
  cycle: 'daily'
})

const templates = [
  { id: 1, name: '消防安全检查' },
  { id: 2, name: '食品卫生检查' },
  { id: 3, name: '设备巡检' }
]

const cycles = [
  { id: 'daily', name: '每日' },
  { id: 'weekly', name: '每周' },
  { id: 'monthly', name: '每月' }
]

const selectedTemplateName = computed(() => {
  const t = templates.find(x => x.id === form.value.templateId)
  return t?.name || '选择模板'
})

const selectedCycleName = computed(() => {
  const c = cycles.find(x => x.id === form.value.cycle)
  return c?.name || '选择周期'
})

const loadTasks = () => {
  tasks.value = [
    { id: 1, name: '每日消防检查', templateName: '消防安全检查', storeName: '全部门店', cycle: 'daily', cycleName: '每日', enabled: true },
    { id: 2, name: '周度卫生检查', templateName: '食品卫生检查', storeName: '总店', cycle: 'weekly', cycleName: '每周', enabled: true }
  ]
}

const onTemplateChange = (e) => {
  form.value.templateId = templates[e.detail.value].id
}

const onCycleChange = (e) => {
  form.value.cycle = cycles[e.detail.value].id
}

const toggleTask = (task) => {
  task.enabled = !task.enabled
  uni.showToast({ title: task.enabled ? '已启用' : '已停用', icon: 'success' })
}

const saveTask = () => {
  if (!form.value.name || !form.value.templateId) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }
  
  const template = templates.find(t => t.id === form.value.templateId)
  const cycle = cycles.find(c => c.id === form.value.cycle)
  
  tasks.value.push({
    id: Date.now(),
    name: form.value.name,
    templateName: template?.name,
    storeName: '全部门店',
    cycle: form.value.cycle,
    cycleName: cycle?.name,
    enabled: true
  })
  
  showAddModal.value = false
  form.value = { name: '', templateId: null, cycle: 'daily' }
  uni.showToast({ title: '创建成功', icon: 'success' })
}

onMounted(() => {
  loadTasks()
})
</script>

<style lang="scss" scoped>
.task-page { min-height: 100vh; background: #f5f7fa; }

.page-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 30rpx; background: #fff;
}
.header-title { font-size: 36rpx; font-weight: 600; color: #303133; }
.add-btn {
  padding: 16rpx 32rpx; background: linear-gradient(135deg, #2979ff, #5c9bff);
  color: #fff; border-radius: 32rpx; font-size: 26rpx;
}

.task-list { padding: 20rpx; }

.task-card {
  display: flex; align-items: center; background: #fff;
  border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.task-main { flex: 1; }
.task-header { display: flex; align-items: center; gap: 12rpx; margin-bottom: 12rpx; }
.task-name { font-size: 30rpx; font-weight: 600; color: #303133; }
.status-tag {
  padding: 4rpx 12rpx; border-radius: 12rpx; font-size: 20rpx;
  &.active { background: #e8f8ef; color: #19be6b; }
  &.inactive { background: #f5f5f5; color: #909399; }
}

.task-info { display: flex; flex-wrap: wrap; gap: 16rpx; }
.info-item { font-size: 24rpx; color: #909399; }

.task-actions { padding-left: 16rpx; }

.empty-state { display: flex; flex-direction: column; align-items: center; padding: 120rpx 0; }
.empty-icon { font-size: 100rpx; margin-bottom: 20rpx; }
.empty-text { font-size: 28rpx; color: #909399; }

/* Modal styles */
.modal-mask {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.5); display: flex;
  align-items: center; justify-content: center; z-index: 999;
}
.modal-content { width: 90%; background: #fff; border-radius: 20rpx; overflow: hidden; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 30rpx; border-bottom: 1rpx solid #f0f0f0; }
.modal-title { font-size: 32rpx; font-weight: 600; }
.modal-close { font-size: 32rpx; color: #909399; }
.modal-body { padding: 30rpx; }
.form-item { margin-bottom: 24rpx; }
.form-label { display: block; font-size: 28rpx; color: #606266; margin-bottom: 12rpx; }
.form-input { width: 100%; height: 80rpx; background: #f5f7fa; border-radius: 8rpx; padding: 0 20rpx; font-size: 28rpx; }
.picker-trigger { display: flex; justify-content: space-between; align-items: center; height: 80rpx; background: #f5f7fa; border-radius: 8rpx; padding: 0 20rpx; font-size: 28rpx; }
.arrow { font-size: 20rpx; color: #909399; }
.modal-footer { display: flex; border-top: 1rpx solid #f0f0f0; }
.cancel-btn, .confirm-btn { flex: 1; text-align: center; padding: 30rpx; font-size: 30rpx; }
.cancel-btn { color: #909399; border-right: 1rpx solid #f0f0f0; }
.confirm-btn { color: #2979ff; font-weight: 600; }
</style>
