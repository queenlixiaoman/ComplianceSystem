/**
 * 用户相关接口
 */
import { get, post, put, del } from './request'

// ============ 用户管理 API ============

// 获取当前用户信息
export const getUserInfo = () => get('/users/me')

// 更新当前用户信息
export const updateUserInfo = (data) => put('/users/me', data)

// 获取用户列表（管理员）
export const getUserList = (params) => get('/users', params)

// 获取用户详情
export const getUserDetail = (id) => get(`/users/${id}`)

// 添加用户
export const addUser = (data) => post('/users', data)

// 更新用户
export const updateUser = (id, data) => put(`/users/${id}`, data)

// 更新用户状态
export const updateUserStatus = (id, status) => put(`/users/${id}/status`, { status })

// 删除用户
export const deleteUser = (id) => del(`/users/${id}`)

// ============ 角色定义 ============

export const ROLES = {
  super_admin: { name: '超级管理员', level: 100 },
  company_admin: { name: '企业管理员', level: 80 },
  store_manager: { name: '门店经理', level: 60 },
  inspector: { name: '巡检员', level: 40 }
}

export const getRoleName = (role) => ROLES[role]?.name || role

// ============ 向下兼容的 Mock 数据 ============
// 这些将在页面改造后移除
export const mockCurrentUser = {
  id: 0,
  name: '未登录',
  phone: '',
  company: '请先登录',
  role: 'inspector',
  roleName: '访客'
}

