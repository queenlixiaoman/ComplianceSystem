/**
 * 巡检任务相关接口
 */
import { get, post, put } from './request'

// 获取任务列表
export const getTaskList = (params) => get('/inspection/tasks', params)

// 获取任务详情
export const getTaskDetail = (id) => get(`/inspection/tasks/${id}`)

// 获取今日待办任务
export const getTodayTasks = () => get('/inspection/tasks/today')

// 提交巡检记录
export const submitInspection = (data) => post('/inspection/records', data)

// 获取巡检历史
export const getInspectionHistory = (params) => get('/inspection/history', params)

// 获取检查项列表
export const getCheckItems = (taskId) => get(`/inspection/tasks/${taskId}/items`)

// 上传巡检图片
export const uploadInspectionImage = (filePath) => {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: 'https://api.example.com/upload/image',
      filePath,
      name: 'file',
      header: {
        'Authorization': `Bearer ${uni.getStorageSync('token')}`
      },
      success: (res) => {
        const data = JSON.parse(res.data)
        if (data.code === 0) {
          resolve(data.data)
        } else {
          reject(data)
        }
      },
      fail: reject
    })
  })
}

// ============ Mock 数据 ============

// 模拟任务类型
export const TASK_TYPES = [
  { id: 1, name: '消防安全', icon: '🔥', color: '#fa3534' },
  { id: 2, name: '食品安全', icon: '🍽️', color: '#19be6b' },
  { id: 3, name: '设备检查', icon: '⚙️', color: '#2979ff' },
  { id: 4, name: '环境卫生', icon: '🧹', color: '#ff9900' }
]

// 模拟今日任务
export const mockTodayTasks = [
  {
    id: 1,
    title: '消防设施日检',
    type: 1,
    typeName: '消防安全',
    status: 0, // 0待检查 1已完成 2逾期
    deadline: '2026-01-13 18:00',
    checkItems: 5,
    completedItems: 0
  },
  {
    id: 2,
    title: '厨房卫生检查',
    type: 2,
    typeName: '食品安全',
    status: 1,
    deadline: '2026-01-13 12:00',
    checkItems: 8,
    completedItems: 8
  },
  {
    id: 3,
    title: '电梯安全巡检',
    type: 3,
    typeName: '设备检查',
    status: 2,
    deadline: '2026-01-12 18:00',
    checkItems: 6,
    completedItems: 2
  }
]

// 模拟检查项
export const mockCheckItems = [
  {
    id: 1,
    taskId: 1,
    name: '灭火器压力是否正常',
    requirePhoto: true,
    checked: false,
    photo: null,
    remark: ''
  },
  {
    id: 2,
    taskId: 1,
    name: '消防通道是否畅通',
    requirePhoto: true,
    checked: false,
    photo: null,
    remark: ''
  },
  {
    id: 3,
    taskId: 1,
    name: '应急灯是否正常',
    requirePhoto: true,
    checked: false,
    photo: null,
    remark: ''
  },
  {
    id: 4,
    taskId: 1,
    name: '消火栓水压是否正常',
    requirePhoto: true,
    checked: false,
    photo: null,
    remark: ''
  },
  {
    id: 5,
    taskId: 1,
    name: '消防警铃是否正常',
    requirePhoto: false,
    checked: false,
    photo: null,
    remark: ''
  }
]
