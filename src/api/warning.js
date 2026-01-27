/**
 * 预警相关接口
 */
import { get, put } from './request'

// 获取预警列表
export const getWarningList = (params) => get('/warnings', params)

// 获取预警详情
export const getWarningDetail = (id) => get(`/warnings/${id}`)

// 处理预警
export const handleWarning = (id, data) => put(`/warnings/${id}/handle`, data)

// 获取预警统计
export const getWarningStats = () => get('/warnings/stats')

// ============ 预警等级常量 ============

export const WARNING_LEVELS = {
  high: { name: '高', color: '#fa3534', icon: '🔴' },
  medium: { name: '中', color: '#ff9900', icon: '🟠' },
  low: { name: '低', color: '#19be6b', icon: '🟢' }
}

export const WARNING_TYPES = {
  task_overdue: { name: '任务逾期', icon: '⏰' },
  inspection_failed: { name: '检查异常', icon: '⚠️' },
  license_expiring: { name: '证照到期', icon: '📋' }
}

export const getLevelInfo = (level) => WARNING_LEVELS[level] || { name: level, color: '#999' }
export const getTypeInfo = (type) => WARNING_TYPES[type] || { name: type, icon: '❓' }

// ============ 向下兼容的 Mock 数据 ============
export const mockWarningStats = { unhandled: 0, handled: 0 }
export const mockWarnings = []

