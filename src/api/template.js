/**
 * 检查模板相关接口
 */
import { get, post, put, del } from './request'

// 获取模板列表
export const getTemplateList = (params) => get('/templates', params)

// 获取模板详情
export const getTemplateDetail = (id) => get(`/templates/${id}`)

// 创建模板
export const createTemplate = (data) => post('/templates', data)

// 更新模板
export const updateTemplate = (id, data) => put(`/templates/${id}`, data)

// 删除模板
export const deleteTemplate = (id) => del(`/templates/${id}`)

// 复制模板
export const copyTemplate = (id) => post(`/templates/${id}/copy`)
