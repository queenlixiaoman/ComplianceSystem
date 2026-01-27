/**
 * 企业相关接口
 */
import { get, put } from './request'

// 获取当前企业信息
export const getCompanyInfo = () => get('/companies/current')

// 更新企业信息
export const updateCompanyInfo = (data) => put('/companies/current', data)
