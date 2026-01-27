/**
 * 订阅相关接口
 */
import { get, post } from './request'

// 获取当前订阅信息
export const getCurrentSubscription = () => get('/subscriptions/current')

// 获取套餐列表
export const getPlans = () => get('/subscriptions/plans')

// 创建订单
export const createOrder = (data) => post('/subscriptions/orders', data)

// 查询订单状态
export const getOrderStatus = (orderId) => get(`/subscriptions/orders/${orderId}`)

// ============ 支付相关 ============

// 微信支付
export const wechatPay = async (payParams) => {
  return new Promise((resolve, reject) => {
    uni.requestPayment({
      provider: 'wxpay',
      ...payParams,
      success: resolve,
      fail: reject
    })
  })
}
