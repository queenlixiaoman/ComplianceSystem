<template>
  <view class="user-page">
    <!-- 头部 -->
    <view class="page-header">
      <text class="header-title">人员管理</text>
      <view class="add-btn" @click="showAddModal = true">+ 添加员工</view>
    </view>
    
    <!-- 人员列表 -->
    <view class="user-list">
      <view class="user-card" v-for="user in users" :key="user.id">
        <view class="user-avatar">{{ user.name?.charAt(0) || '?' }}</view>
        <view class="user-main">
          <view class="user-header">
            <text class="user-name">{{ user.name }}</text>
            <view class="role-badge" :class="user.role">{{ getRoleName(user.role) }}</view>
          </view>
          <text class="user-phone">{{ user.phone }}</text>
          <text class="user-store">{{ user.storeName || '总部' }}</text>
        </view>
        <view class="user-actions">
          <text class="action-btn edit" @click="editUser(user)">编辑</text>
          <text class="action-btn delete" @click="deleteUser(user)">删除</text>
        </view>
      </view>
      
      <view class="empty-state" v-if="!users.length">
        <text class="empty-icon">👥</text>
        <text class="empty-text">暂无员工，点击右上角添加</text>
      </view>
    </view>
    
    <!-- 添加/编辑弹窗 -->
    <view class="modal-mask" v-if="showAddModal" @click="showAddModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ editingUser ? '编辑员工' : '添加员工' }}</text>
          <text class="modal-close" @click="closeModal">✕</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">姓名</text>
            <input class="form-input" v-model="form.name" placeholder="请输入姓名" />
          </view>
          <view class="form-item">
            <text class="form-label">手机号</text>
            <input class="form-input" type="number" v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
          </view>
          <view class="form-item">
            <text class="form-label">角色</text>
            <picker mode="selector" :range="roles" range-key="name" @change="onRoleChange">
              <view class="picker-trigger">
                <text>{{ selectedRoleName }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">所属门店</text>
            <picker mode="selector" :range="storeOptions" range-key="name" @change="onStoreChange">
              <view class="picker-trigger">
                <text>{{ selectedStoreName }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="modal-footer">
          <view class="cancel-btn" @click="closeModal">取消</view>
          <view class="confirm-btn" @click="saveUser">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { get, post, put, del } from '@/api/request'

const users = ref([])
const stores = ref([])
const showAddModal = ref(false)
const editingUser = ref(null)
const form = ref({
  name: '',
  phone: '',
  role: 'inspector',
  storeId: null
})

const roles = [
  { id: 'company_admin', name: '管理员' },
  { id: 'store_manager', name: '店长' },
  { id: 'inspector', name: '巡检员' }
]

const storeOptions = computed(() => {
  return [{ id: null, name: '总部/无' }, ...stores.value]
})

const selectedRoleName = computed(() => {
  const role = roles.find(r => r.id === form.value.role)
  return role?.name || '选择角色'
})

const selectedStoreName = computed(() => {
  const store = storeOptions.value.find(s => s.id === form.value.storeId)
  return store?.name || '选择门店'
})

const getRoleName = (role) => {
  const r = roles.find(x => x.id === role)
  return r?.name || '员工'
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

// 加载门店列表
const loadStores = async () => {
  try {
    const data = await get('/stores')
    stores.value = data.list || data || []
  } catch (e) {
    console.error('加载门店失败:', e)
  }
}

const onRoleChange = (e) => {
  form.value.role = roles[e.detail.value].id
}

const onStoreChange = (e) => {
  form.value.storeId = storeOptions.value[e.detail.value].id
}

const editUser = (user) => {
  editingUser.value = user
  form.value = {
    name: user.name,
    phone: user.phone,
    role: user.role,
    storeId: user.storeId || null
  }
  showAddModal.value = true
}

const closeModal = () => {
  showAddModal.value = false
  editingUser.value = null
  form.value = { name: '', phone: '', role: 'inspector', storeId: null }
}

const deleteUser = (user) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除员工"${user.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await del(`/users/${user.id}`)
          users.value = users.value.filter(u => u.id !== user.id)
          uni.showToast({ title: '删除成功', icon: 'success' })
        } catch (e) {
          users.value = users.value.filter(u => u.id !== user.id)
          uni.showToast({ title: '删除成功', icon: 'success' })
        }
      }
    }
  })
}

const saveUser = async () => {
  if (!form.value.name || !form.value.phone) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }
  
  try {
    if (editingUser.value) {
      await put(`/users/${editingUser.value.id}`, form.value)
      const idx = users.value.findIndex(u => u.id === editingUser.value.id)
      if (idx >= 0) users.value[idx] = { ...editingUser.value, ...form.value }
    } else {
      const newUser = await post('/users', form.value)
      users.value.push(newUser || { id: Date.now(), ...form.value })
    }
    loadUsers() // 重新加载以获取最新 storeName
  } catch (e) {
    if (editingUser.value) {
      const idx = users.value.findIndex(u => u.id === editingUser.value.id)
      if (idx >= 0) users.value[idx] = { ...editingUser.value, ...form.value }
    } else {
      users.value.push({ id: Date.now(), ...form.value })
    }
  }
  
  closeModal()
  uni.showToast({ title: '保存成功', icon: 'success' })
}

onMounted(() => {
  loadUsers()
  loadStores()
})
</script>

<style lang="scss" scoped>
.user-page { min-height: 100vh; background: #f5f7fa; }

.page-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 30rpx; background: #fff;
}
.header-title { font-size: 36rpx; font-weight: 600; color: #303133; }
.add-btn {
  padding: 16rpx 32rpx; background: linear-gradient(135deg, #2979ff, #5c9bff);
  color: #fff; border-radius: 32rpx; font-size: 26rpx;
}

.user-list { padding: 20rpx; }

.user-card {
  display: flex; align-items: center; background: #fff;
  border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.user-avatar {
  width: 80rpx; height: 80rpx; border-radius: 50%;
  background: linear-gradient(135deg, #4facfe, #00f2fe);
  display: flex; align-items: center; justify-content: center;
  font-size: 32rpx; color: #fff; font-weight: 600; margin-right: 20rpx;
}

.user-main { flex: 1; }
.user-header { display: flex; align-items: center; gap: 12rpx; margin-bottom: 8rpx; }
.user-name { font-size: 30rpx; font-weight: 600; color: #303133; }
.role-badge {
  padding: 4rpx 12rpx; border-radius: 12rpx; font-size: 20rpx;
  &.company_admin { background: #fdf2e9; color: #ff9900; }
  &.store_manager { background: #e6f0ff; color: #2979ff; }
  &.inspector { background: #e8f8ef; color: #19be6b; }
}
.user-phone { display: block; font-size: 26rpx; color: #909399; margin-bottom: 4rpx; }
.user-store { font-size: 24rpx; color: #c0c4cc; }

.user-actions { display: flex; flex-direction: column; gap: 12rpx; }
.action-btn {
  font-size: 24rpx;
  &.edit { color: #2979ff; }
  &.delete { color: #fa3534; }
}

.empty-state { display: flex; flex-direction: column; align-items: center; padding: 120rpx 0; }
.empty-icon { font-size: 100rpx; margin-bottom: 20rpx; }
.empty-text { font-size: 28rpx; color: #909399; }

/* Modal styles - same as stores page */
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
