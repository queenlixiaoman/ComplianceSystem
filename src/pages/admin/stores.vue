<template>
  <view class="store-page">
    <!-- 头部 -->
    <view class="page-header">
      <text class="header-title">门店管理</text>
      <view class="add-btn" @click="showAddModal = true">+ 添加门店</view>
    </view>
    
    <!-- 门店列表 -->
    <view class="store-list">
      <view class="store-card" v-for="store in stores" :key="store.id">
        <view class="store-main">
          <text class="store-name">{{ store.name }}</text>
          <text class="store-address">{{ store.address }}</text>
          <view class="store-meta">
            <text class="meta-item">负责人: {{ store.managerName || '未分配' }}</text>
            <text class="meta-item">员工: {{ store.staffCount || 0 }}人</text>
          </view>
          <view class="store-tasks" v-if="store.activeTasks && store.activeTasks.length">
            <view class="task-badge" v-for="task in store.activeTasks" :key="task.id">
              📋 {{ task.name }} ({{ task.templateName }})
            </view>
          </view>
        </view>
        <view class="store-actions">
          <text class="action-btn link" @click="goToTaskConfig(store)">配置任务</text>
          <text class="action-btn edit" @click="editStore(store)">编辑</text>
          <text class="action-btn delete" @click="deleteStore(store)">删除</text>
        </view>
      </view>
      
      <view class="empty-state" v-if="!stores.length">
        <text class="empty-icon">🏪</text>
        <text class="empty-text">暂无门店，点击右上角添加</text>
      </view>
    </view>
    
    <!-- 添加/编辑弹窗 -->
    <view class="modal-mask" v-if="showAddModal" @click="showAddModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ editingStore ? '编辑门店' : '添加门店' }}</text>
          <text class="modal-close" @click="showAddModal = false">✕</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">门店名称</text>
            <input class="form-input" v-model="form.name" placeholder="请输入门店名称" />
          </view>
          <view class="form-item">
            <text class="form-label">门店地址</text>
            <input class="form-input" v-model="form.address" placeholder="请输入门店地址" />
          </view>
          <view class="form-item">
            <text class="form-label">负责人</text>
            <picker mode="selector" :range="userOptions" range-key="name" @change="onManagerChange">
              <view class="picker-trigger">
                <text>{{ selectedManagerName }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="modal-footer">
          <view class="cancel-btn" @click="showAddModal = false">取消</view>
          <view class="confirm-btn" @click="saveStore">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { get, post, put, del } from '@/api/request'

const stores = ref([])
const users = ref([])
const taskConfigs = ref([])
const showAddModal = ref(false)
const editingStore = ref(null)
const form = ref({
  name: '',
  address: '',
  managerId: null
})

const userOptions = computed(() => {
  return [{ id: null, name: '未分配' }, ...users.value]
})

const selectedManagerName = computed(() => {
  const user = userOptions.value.find(u => u.id === form.value.managerId)
  return user?.name || '选择负责人'
})

// 加载门店列表
const loadStores = async () => {
  try {
    const data = await get('/stores')
    stores.value = data.list || data || []
  } catch (e) {
    console.error('加载门店失败:', e)
  }
}

const loadTaskConfigs = async () => {
  try {
    const data = await get('/inspections/configs')
    taskConfigs.value = data.list || data || []
    
    // 关联到门店
    stores.value = stores.value.map(store => {
      const activeTasks = taskConfigs.value.filter(config => 
        config.status === 'active' && 
        (config.storeIds || []).includes(store.id)
      )
      return { ...store, activeTasks }
    })
  } catch (e) {
    console.error('加载任务配置失败:', e)
  }
}

// 加载用户列表（点长及以上角色）
const loadUsers = async () => {
  try {
    const data = await get('/users')
    users.value = (data.list || data || [])
  } catch (e) {
    console.error('加载用户失败:', e)
  }
}

const onManagerChange = (e) => {
  form.value.managerId = userOptions.value[e.detail.value].id
}

const editStore = (store) => {
  editingStore.value = store
  form.value = {
    name: store.name,
    address: store.address,
    managerId: store.managerId || null
  }
  showAddModal.value = true
}

const goToTaskConfig = (store) => {
  uni.navigateTo({
    url: `/pages/admin/tasks?storeId=${store.id}`
  })
}

const deleteStore = (store) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除门店"${store.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await del(`/stores/${store.id}`)
          stores.value = stores.value.filter(s => s.id !== store.id)
          uni.showToast({ title: '删除成功', icon: 'success' })
        } catch (e) {
          stores.value = stores.value.filter(s => s.id !== store.id)
          uni.showToast({ title: '删除成功', icon: 'success' })
        }
      }
    }
  })
}

const saveStore = async () => {
  if (!form.value.name) {
    uni.showToast({ title: '请输入门店名称', icon: 'none' })
    return
  }
  
  try {
    if (editingStore.value) {
      await put(`/stores/${editingStore.value.id}`, form.value)
      uni.showToast({ title: '修改成功', icon: 'success' })
    } else {
      await post('/stores', form.value)
      uni.showToast({ title: '添加成功', icon: 'success' })
    }
    
    showAddModal.value = false
    editingStore.value = null
    form.value = { name: '', address: '', managerId: null }
    loadStores()
  } catch (e) {
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}

onMounted(async () => {
  await loadStores()
  await loadTaskConfigs()
  loadUsers()
})
</script>

<style lang="scss" scoped>
.store-page {
  min-height: 100vh;
  background: #f5f7fa;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  background: #fff;
}

.header-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #303133;
}

.add-btn {
  padding: 16rpx 32rpx;
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  color: #fff;
  border-radius: 32rpx;
  font-size: 26rpx;
}

.store-list {
  padding: 20rpx;
}

.store-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.store-main {
  margin-bottom: 16rpx;
}

.store-name {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8rpx;
}

.store-address {
  font-size: 26rpx;
  color: #909399;
  margin-bottom: 12rpx;
}

.store-meta {
  display: flex;
  gap: 24rpx;
  margin-bottom: 20rpx;
  
  .meta-item {
    font-size: 24rpx;
    color: #606266;
  }
}

.store-tasks {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 20rpx;
}

.task-badge {
  background: #fdf6ec;
  color: #e6a23c;
  font-size: 20rpx;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  border: 1rpx solid #faecd8;
}

.store-actions {
  display: flex;
  gap: 24rpx;
  border-top: 1rpx solid #f0f0f0;
  padding-top: 16rpx;
}

.action-btn {
  font-size: 26rpx;
  
  &.link { color: #67c23a; }
  &.edit { color: #2979ff; }
  &.delete { color: #fa3534; }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
}

.empty-icon { font-size: 100rpx; margin-bottom: 20rpx; }
.empty-text { font-size: 28rpx; color: #909399; }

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
</style>

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
}

.empty-icon { font-size: 100rpx; margin-bottom: 20rpx; }
.empty-text { font-size: 28rpx; color: #909399; }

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
</style>
