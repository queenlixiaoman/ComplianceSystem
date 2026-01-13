/**
 * 风险预警相关接口
 */
import { get, post } from './request'

// 获取预警列表
export const getWarningList = (params) => get('/warnings', params)

// 获取预警详情
export const getWarningDetail = (id) => get(`/warnings/${id}`)

// 处理预警
export const handleWarning = (id, data) => post(`/warnings/${id}/handle`, data)

// 获取预警统计
export const getWarningStats = () => get('/warnings/stats')

// ============ Mock 数据 ============

// 预警类型
export const WARNING_TYPES = [
  { id: 1, name: '逾期未检', icon: '⏰', color: '#fa3534' },
  { id: 2, name: '重复图片', icon: '📷', color: '#ff9900' },
  { id: 3, name: '异常数据', icon: '⚠️', color: '#e6a23c' },
  { id: 4, name: '设备故障', icon: '🔧', color: '#909399' }
]

// 模拟预警列表
export const mockWarnings = [
  {
    id: 1,
    type: 1,
    typeName: '逾期未检',
    title: '消防设施巡检已逾期3天',
    content: '消防设施日检任务已超过规定时间3天未执行',
    level: 3, // 1低 2中 3高
    levelName: '高',
    createTime: '2026-01-10 09:00:00',
    status: 0, // 0未处理 1已处理
    relatedTask: {
      id: 1,
      title: '消防设施日检'
    }
  },
  {
    id: 2,
    type: 2,
    typeName: '重复图片',
    title: '检测到重复图片',
    content: '厨房卫生检查中上传的图片与历史记录相似度达95%',
    level: 2,
    levelName: '中',
    createTime: '2026-01-11 14:30:00',
    status: 0,
    relatedTask: {
      id: 2,
      title: '厨房卫生检查'
    }
  },
  {
    id: 3,
    type: 3,
    typeName: '异常数据',
    title: '冷藏温度异常',
    content: '冷藏设备温度记录显示-2°C，低于正常范围',
    level: 2,
    levelName: '中',
    createTime: '2026-01-12 08:15:00',
    status: 1,
    handleTime: '2026-01-12 09:00:00',
    handleRemark: '已调整设备温度',
    relatedTask: {
      id: 5,
      title: '冷链设备检查'
    }
  }
]

// 模拟预警统计
export const mockWarningStats = {
  total: 12,
  unhandled: 5,
  highLevel: 2,
  todayNew: 1
}
