/**
 * 用户相关接口
 */
import { get, post, put } from './request'

// 登录
export const login = (data) => post('/user/login', data)

// 获取用户信息
export const getUserInfo = () => get('/user/info')

// 更新用户信息
export const updateUserInfo = (data) => put('/user/info', data)

// 获取用户列表（管理员）
export const getUserList = (params) => get('/admin/users', params)

// 添加用户
export const addUser = (data) => post('/admin/users', data)

// 更新用户
export const updateUser = (id, data) => put(`/admin/users/${id}`, data)

// ============ Mock 数据 ============

// 模拟当前用户
export const mockCurrentUser = {
  id: 1,
  name: '张三',
  phone: '138****8888',
  avatar: '/static/avatar.png',
  role: 'admin', // admin管理员 inspector巡检员
  roleName: '管理员',
  company: 'XX物业管理有限公司',
  department: '安全管理部'
}

// 模拟用户列表
export const mockUsers = [
  {
    id: 1,
    name: '张三',
    phone: '13800138001',
    role: 'admin',
    roleName: '管理员',
    status: 1,
    createTime: '2025-06-01'
  },
  {
    id: 2,
    name: '李四',
    phone: '13800138002',
    role: 'inspector',
    roleName: '巡检员',
    status: 1,
    createTime: '2025-07-15'
  },
  {
    id: 3,
    name: '王五',
    phone: '13800138003',
    role: 'inspector',
    roleName: '巡检员',
    status: 1,
    createTime: '2025-08-20'
  }
]
