<template>
  <view class="users-page">
    <!-- 标题栏 -->
    <view class="page-header">
      <text class="header-title">人员管理</text>
      <view class="add-btn" @click="showAddModal">
        <text>+ 添加人员</text>
      </view>
    </view>
    
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <text class="search-icon">🔍</text>
        <input 
          v-model="searchKeyword"
          placeholder="搜索姓名或手机号"
          placeholder-class="placeholder"
        />
      </view>
    </view>
    
    <!-- 角色筛选 -->
    <view class="role-filter">
      <view 
        class="role-item"
        :class="{ active: activeRole === null }"
        @click="setActiveRole(null)"
      >
        全部
      </view>
      <view 
        class="role-item"
        :class="{ active: activeRole === 'admin' }"
        @click="setActiveRole('admin')"
      >
        管理员
      </view>
      <view 
        class="role-item"
        :class="{ active: activeRole === 'inspector' }"
        @click="setActiveRole('inspector')"
      >
        巡检员
      </view>
    </view>
    
    <!-- 人员列表 -->
    <view class="user-list">
      <view 
        class="user-card" 
        v-for="user in filteredUsers" 
        :key="user.id"
      >
        <view class="user-avatar">
          <text>{{ user.name.charAt(0) }}</text>
        </view>
        
        <view class="user-info">
          <view class="user-header">
            <text class="user-name">{{ user.name }}</text>
            <view class="role-badge" :class="user.role">
              {{ user.roleName }}
            </view>
          </view>
          <text class="user-phone">{{ user.phone }}</text>
          <text class="user-date">加入时间: {{ user.createTime }}</text>
        </view>
        
        <view class="user-status" :class="user.status === 1 ? 'active' : 'inactive'">
          {{ user.status === 1 ? '正常' : '停用' }}
        </view>
        
        <view class="user-actions">
          <view class="action-icon" @click="editUser(user)">✏️</view>
          <view class="action-icon" @click="toggleUserStatus(user)">
            {{ user.status === 1 ? '🔒' : '🔓' }}
          </view>
        </view>
      </view>
      
      <view class="empty-state" v-if="!filteredUsers.length">
        <text class="empty-icon">👥</text>
        <text class="empty-text">暂无人员数据</text>
      </view>
    </view>
    
    <!-- 添加/编辑弹窗 -->
    <view class="modal-mask" v-if="showModal" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ isEdit ? '编辑人员' : '添加人员' }}</text>
          <text class="modal-close" @click="closeModal">✕</text>
        </view>
        
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">姓名</text>
            <input 
              class="form-input"
              v-model="formData.name"
              placeholder="请输入姓名"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">手机号</text>
            <input 
              class="form-input"
              type="number"
              v-model="formData.phone"
              placeholder="请输入手机号"
              maxlength="11"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">角色</text>
            <view class="role-select">
              <view 
                class="role-option"
                :class="{ active: formData.role === 'admin' }"
                @click="formData.role = 'admin'"
              >
                管理员
              </view>
              <view 
                class="role-option"
                :class="{ active: formData.role === 'inspector' }"
                @click="formData.role = 'inspector'"
              >
                巡检员
              </view>
            </view>
          </view>
        </view>
        
        <view class="modal-footer">
          <view class="btn cancel" @click="closeModal">取消</view>
          <view class="btn confirm" @click="saveUser">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { mockUsers } from '@/api/user'

const searchKeyword = ref('')
const activeRole = ref(null)
const showModal = ref(false)
const isEdit = ref(false)

const users = ref([...mockUsers])

const formData = ref({
  id: null,
  name: '',
  phone: '',
  role: 'inspector',
  roleName: '巡检员',
  status: 1,
  createTime: ''
})

const filteredUsers = computed(() => {
  return users.value.filter(user => {
    // 关键字筛选
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      if (!user.name.toLowerCase().includes(keyword) && 
          !user.phone.includes(keyword)) {
        return false
      }
    }
    // 角色筛选
    if (activeRole.value && user.role !== activeRole.value) {
      return false
    }
    return true
  })
})

const setActiveRole = (role) => {
  activeRole.value = role
}

const showAddModal = () => {
  isEdit.value = false
  const today = new Date()
  formData.value = {
    id: null,
    name: '',
    phone: '',
    role: 'inspector',
    roleName: '巡检员',
    status: 1,
    createTime: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  }
  showModal.value = true
}

const editUser = (user) => {
  isEdit.value = true
  formData.value = { ...user }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const saveUser = () => {
  if (!formData.value.name.trim()) {
    uni.showToast({ title: '请输入姓名', icon: 'none' })
    return
  }
  if (!formData.value.phone || formData.value.phone.length !== 11) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return
  }
  
  formData.value.roleName = formData.value.role === 'admin' ? '管理员' : '巡检员'
  
  if (isEdit.value) {
    const index = users.value.findIndex(u => u.id === formData.value.id)
    if (index > -1) {
      users.value[index] = { ...formData.value }
    }
  } else {
    const newId = Math.max(...users.value.map(u => u.id)) + 1
    users.value.push({ ...formData.value, id: newId })
  }
  
  closeModal()
  uni.showToast({ title: '保存成功', icon: 'success' })
}

const toggleUserStatus = (user) => {
  const action = user.status === 1 ? '停用' : '启用'
  uni.showModal({
    title: '确认操作',
    content: `确定要${action}用户"${user.name}"吗？`,
    success: (res) => {
      if (res.confirm) {
        user.status = user.status === 1 ? 0 : 1
        uni.showToast({ title: `已${action}`, icon: 'success' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.users-page {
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

.search-bar {
  padding: 16rpx 20rpx;
  background: #fff;
  margin-top: 2rpx;
}

.search-input {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 40rpx;
  padding: 16rpx 24rpx;
  
  .search-icon {
    margin-right: 12rpx;
    font-size: 28rpx;
  }
  
  input {
    flex: 1;
    font-size: 28rpx;
  }
}

.placeholder {
  color: #c0c4cc;
}

.role-filter {
  display: flex;
  padding: 16rpx 20rpx;
  background: #fff;
  margin-top: 2rpx;
  gap: 20rpx;
}

.role-item {
  font-size: 28rpx;
  color: #909399;
  padding: 8rpx 0;
  position: relative;
  
  &.active {
    color: #2979ff;
    font-weight: 600;
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 4rpx;
      background: #2979ff;
      border-radius: 2rpx;
    }
  }
}

.user-list {
  padding: 20rpx;
}

.user-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.user-avatar {
  width: 80rpx;
  height: 80rpx;
  background: linear-gradient(135deg, #2979ff, #5c9bff);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: 600;
  margin-right: 20rpx;
}

.user-info {
  flex: 1;
}

.user-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 8rpx;
}

.user-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
}

.role-badge {
  font-size: 20rpx;
  padding: 2rpx 12rpx;
  border-radius: 12rpx;
  
  &.admin {
    background: #fef0e5;
    color: #ff9900;
  }
  
  &.inspector {
    background: #e6f7ff;
    color: #2979ff;
  }
}

.user-phone {
  font-size: 26rpx;
  color: #606266;
  display: block;
  margin-bottom: 4rpx;
}

.user-date {
  font-size: 22rpx;
  color: #909399;
}

.user-status {
  font-size: 24rpx;
  padding: 6rpx 16rpx;
  border-radius: 16rpx;
  margin-right: 16rpx;
  
  &.active {
    background: #e8f8ef;
    color: #19be6b;
  }
  
  &.inactive {
    background: #f0f0f0;
    color: #909399;
  }
}

.user-actions {
  display: flex;
  gap: 16rpx;
}

.action-icon {
  font-size: 32rpx;
  padding: 8rpx;
  
  &:active {
    opacity: 0.7;
  }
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

.role-select {
  display: flex;
  gap: 20rpx;
}

.role-option {
  flex: 1;
  text-align: center;
  padding: 20rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #606266;
  border: 2rpx solid transparent;
  
  &.active {
    background: #e6f7ff;
    border-color: #2979ff;
    color: #2979ff;
  }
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
