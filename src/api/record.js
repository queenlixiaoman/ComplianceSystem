/**
 * 台账记录相关接口
 */
import { get } from './request'

// 获取台账列表
export const getRecordList = (params) => get('/records', params)

// 获取台账详情
export const getRecordDetail = (id) => get(`/records/${id}`)

// 导出 PDF
export const exportPdf = (params) => get('/records/export/pdf', params)

// 导出 Excel
export const exportExcel = (params) => get('/records/export/excel', params)
