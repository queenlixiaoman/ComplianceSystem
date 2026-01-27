/**
 * 巡检任务相关接口
 */
import { get, post } from './request'
import { API_BASE_URL } from '@/config'

// ============ 任务相关 ============

// 获取任务列表
export const getTaskList = (params) => get('/inspections/tasks', params)

// 获取任务详情
export const getTaskDetail = (id) => get(`/inspections/tasks/${id}`)

// ============ 巡检记录相关 ============

// 提交巡检记录
export const submitInspection = (data) => post('/inspections/records', data)

// 获取巡检历史
export const getInspectionHistory = (params) => get('/inspections/records', params)

// 获取巡检记录详情
export const getInspectionDetail = (id) => get(`/inspections/records/${id}`)

// ============ 文件上传 ============

// 上传巡检图片
export const uploadInspectionImage = (filePath) => {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: `${API_BASE_URL}/inspections/upload`,
      filePath,
      name: 'file',
      header: {
        'Authorization': `Bearer ${uni.getStorageSync('access_token')}`
      },
      success: (res) => {
        const data = JSON.parse(res.data)
        if (data.code === 0) {
          resolve(data.data)
        } else {
          uni.showToast({ title: data.message || '上传失败', icon: 'none' })
          reject(data)
        }
      },
      fail: (err) => {
        uni.showToast({ title: '上传失败', icon: 'none' })
        reject(err)
      }
    })
  })
}

// ============ 任务类型常量 ============

export const TASK_TYPES = [
  { id: 1, name: '消防安全', icon: '🔥', color: '#fa3534' },
  { id: 2, name: '食品安全', icon: '🍽️', color: '#19be6b' },
  { id: 3, name: '设备检查', icon: '⚙️', color: '#2979ff' },
  { id: 4, name: '环境卫生', icon: '🧹', color: '#ff9900' }
]

export const TASK_STATUS = {
  pending: { name: '待检查', color: '#ff9900' },
  completed: { name: '已完成', color: '#19be6b' },
  overdue: { name: '已逾期', color: '#fa3534' }
}

export const getStatusInfo = (status) => TASK_STATUS[status] || { name: status, color: '#999' }

// ============ 向下兼容的 Mock 数据 ============
export const mockTodayTasks = []
export const mockCheckItems = []


