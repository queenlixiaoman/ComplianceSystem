/**
 * 检查模板相关接口
 */
import { get, post, put, del } from './request'

// 获取行业列表
export const getIndustryList = () => get('/industries')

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

// 行业类型 (UI 常量)
export const INDUSTRY_TYPES = [
  { id: 1, name: '餐饮', icon: '🍽️' },
  { id: 2, name: '物业', icon: '🏢' },
  { id: 10, name: '零售', icon: '🛒' },
  { id: 3, name: '培训机构', icon: '📚' },
  { id: 4, name: '工厂', icon: '🏭' },
  { id: 5, name: '医疗', icon: '🏥' }
]


