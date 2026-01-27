/**
 * 数据看板相关接口
 */
import { get } from './request'

// 获取概览数据
export const getOverview = () => get('/dashboard/overview')

// 获取趋势数据
export const getTrends = (params) => get('/dashboard/trends', params)

// 获取门店排名
export const getStoreRanking = () => get('/dashboard/store-ranking')
