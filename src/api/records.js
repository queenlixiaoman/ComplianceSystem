/**
 * 台账记录相关接口
 */
import { get, post } from './request'

// 获取台账列表
export const getRecordList = (params) => get('/records', params)

// 获取台账详情
export const getRecordDetail = (id) => get(`/records/${id}`)

// 导出台账PDF
export const exportRecordPdf = (params) => post('/records/export', params)

// 获取台账统计
export const getRecordStats = () => get('/records/stats')

// ============ 常量 ============

export const RECORD_STATUS = {
  normal: 1,
  abnormal: 2
}

