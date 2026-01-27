/**
 * 门店相关接口
 */
import { get, post, put, del } from './request'

// 获取门店列表
export const getStoreList = (params) => get('/stores', params)

// 获取门店详情
export const getStoreDetail = (id) => get(`/stores/${id}`)

// 创建门店
export const createStore = (data) => post('/stores', data)

// 更新门店
export const updateStore = (id, data) => put(`/stores/${id}`, data)

// 删除门店
export const deleteStore = (id) => del(`/stores/${id}`)
