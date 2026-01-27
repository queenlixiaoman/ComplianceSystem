<template>
  <view class="task-page">
    <!-- 头部 -->
    <view class="page-header">
      <text class="header-title">任务配置</text>
      <view class="header-actions">
        <view class="action-btn secondary" @click="generateTodayTasks">立即生成任务</view>
        <view class="action-btn primary" @click="showAddModal = true">+ 新建任务</view>
      </view>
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
          
          <view class="form-item">
            <text class="form-label">分配给谁</text>
            <picker mode="selector" :range="assignTypes" range-key="name" @change="onAssignTypeChange">
              <view class="picker-trigger">
                <text>{{ selectedAssignTypeName }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>

          <view class="form-item" v-if="form.assignType === 'specific'">
            <text class="form-label">选择执行人 ({{ form.assigneeIds.length }}个)</text>
            <view class="user-selector">
              <view 
                class="user-tag" 
                v-for="user in users" 
                :key="user.id"
                :class="{ active: form.assigneeIds.includes(user.id) }"
                @click="toggleUserSelection(user.id)"
              >
                {{ user.name }}
              </view>
            </view>
          </view>

          <view class="form-item">
            <view class="label-header">
              <text class="form-label">适用门店 ({{ form.storeIds.length }}个)</text>
              <view class="label-actions">
                <text class="action-text" @click="selectAllStores">全选</text>
                <text class="action-text delete" @click="form.storeIds = []">清空</text>
              </view>
            </view>
            <view class="store-selector">
              <view 
                class="store-tag" 
                v-for="store in stores" 
                :key="store.id"
                :class="{ active: form.storeIds.includes(store.id) }"
                @click="toggleStoreSelection(store.id)"
              >
                {{ store.name }}
              </view>
            </view>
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
import { get, post, put, del } from '@/api/request'
import { getTemplateList } from '@/api/template'

const tasks = ref([])
const templates = ref([])
const stores = ref([])
const users = ref([])
const showAddModal = ref(false)
const form = ref({
  name: '',
  templateId: null,
  cycle: 'daily',
  time: '09:00',
  storeIds: [],
  assignType: 'all_staff',
  assigneeIds: []
})

const assignTypes = [
  { id: 'all_staff', name: '全员可见 (自领)' },
  { id: 'store_manager', name: '店长负责 (自动分配)' },
  { id: 'specific', name: '指定人员' }
]

const cycles = [
  { id: 'daily', name: '每日' },
  { id: 'weekly', name: '每周' },
  { id: 'monthly', name: '每月' }
]

const selectedTemplateName = computed(() => {
  const t = templates.value.find(x => x.id === form.value.templateId)
  return t?.name || '选择模板'
})

const selectedAssignTypeName = computed(() => {
  const a = assignTypes.find(x => x.id === form.value.assignType)
  return a?.name || '选择分配方式'
})

// 加载任务配置列表
const loadTasks = async () => {
  try {
    const data = await get('/inspections/configs')
    tasks.value = data.list || data || []
  } catch (e) {
    console.error('加载任务失败:', e)
  }
}

// 加载模板列表
const loadTemplates = async () => {
  try {
    const data = await getTemplateList()
    templates.value = data.list || data || []
  } catch (e) {
    console.error('加载模板失败:', e)
  }
}

// 加载门店列表
const loadStores = async () => {
  try {
    const data = await get('/stores')
    stores.value = data.list || data || []
    
    // 如果只有1家门店（店长看到的通常只有1家），直接默认选中
    if (stores.value.length === 1 && form.value.storeIds.length === 0) {
      form.value.storeIds = [stores.value[0].id]
    }
  } catch (e) {
    console.error('加载门店失败:', e)
  }
}

// 加载用户列表
const loadUsers = async () => {
  try {
    const data = await get('/users')
    users.value = data.list || data || []
  } catch (e) {
    console.error('加载用户失败:', e)
  }
}

const toggleUserSelection = (id) => {
  const index = form.value.assigneeIds.indexOf(id)
  if (index > -1) {
    form.value.assigneeIds.splice(index, 1)
  } else {
    form.value.assigneeIds.push(id)
  }
}

const selectAllStores = () => {
  form.value.storeIds = stores.value.map(s => s.id)
}

const onAssignTypeChange = (e) => {
  form.value.assignType = assignTypes[e.detail.value].id
}

const generateTodayTasks = async () => {
  try {
    const res = await post('/inspections/configs/generate')
    uni.showToast({ title: res.message || '生成成功', icon: 'none' })
  } catch (e) {
    uni.showToast({ title: e.message || '生成失败', icon: 'none' })
  }
}

const onTemplateChange = (e) => {
  form.value.templateId = templates.value[e.detail.value].id
}

const onCycleChange = (e) => {
  form.value.cycle = cycles[e.detail.value].id
}

const toggleTask = async (task) => {
  const newStatus = task.status === 'active' ? 'disabled' : 'active'
  try {
    await put(`/inspections/configs/${task.id}`, { status: newStatus })
    task.status = newStatus
    uni.showToast({ title: newStatus === 'active' ? '已启用' : '已停用', icon: 'success' })
  } catch (e) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

const saveTask = async () => {
  if (!form.value.name || !form.value.templateId || form.value.storeIds.length === 0) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }
  
  try {
    await post('/inspections/configs', form.value)
    uni.showToast({ title: '创建成功', icon: 'success' })
    showAddModal.value = false
    form.value = { name: '', templateId: null, cycle: 'daily', time: '09:00', storeIds: [] }
    loadTasks()
  } catch (e) {
    uni.showToast({ title: e.message || '创建失败', icon: 'none' })
  }
}

onMounted(() => {
  loadTasks()
  loadTemplates()
  loadStores()
  loadUsers()
})


</script>

<style lang="scss" scoped>
.task-page { min-height: 100vh; background: #f5f7fa; }

.page-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 30rpx; background: #fff;
}
.header-title { font-size: 36rpx; font-weight: 600; color: #303133; }
.header-actions { display: flex; gap: 16rpx; }
.action-btn {
  padding: 16rpx 28rpx; border-radius: 32rpx; font-size: 24rpx; font-weight: 600;
  &.primary { background: linear-gradient(135deg, #2979ff, #5c9bff); color: #fff; }
  &.secondary { background: #f0f7ff; color: #2979ff; border: 1rpx solid #2979ff; }
  &:active { opacity: 0.8; }
}

.label-header {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 12rpx;
}
.label-actions {
  display: flex; gap: 20rpx;
}
.action-text {
  font-size: 22rpx; color: #2979ff;
  &.delete { color: #fa3534; }
}

.store-selector, .user-selector {
  display: flex; flex-wrap: wrap; gap: 12rpx; margin-top: 10rpx;
}
.store-tag, .user-tag {
  padding: 8rpx 20rpx; background: #f5f5f5; border-radius: 8rpx;
  font-size: 24rpx; color: #606266; border: 1rpx solid transparent;
  &.active {
    background: #e6f7ff; color: #2979ff; border-color: #2979ff;
  }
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
