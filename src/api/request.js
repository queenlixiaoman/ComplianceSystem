/**
 * 统一请求封装
 */
import { API_BASE_URL, REQUEST_TIMEOUT } from '@/config'

// 获取 Token
const getToken = () => {
  return uni.getStorageSync('access_token') || ''
}

// 保存 Token
export const setToken = (accessToken, refreshToken) => {
  uni.setStorageSync('access_token', accessToken)
  if (refreshToken) {
    uni.setStorageSync('refresh_token', refreshToken)
  }
}

// 清除 Token
export const clearToken = () => {
  uni.removeStorageSync('access_token')
  uni.removeStorageSync('refresh_token')
  uni.removeStorageSync('user_info')
}

// 请求拦截器
const requestInterceptor = (config) => {
  const token = getToken()
  if (token) {
    config.header = {
      ...config.header,
      'Authorization': `Bearer ${token}`
    }
  }
  return config
}

// 响应拦截器
const responseInterceptor = (response) => {
  const { statusCode, data } = response
  
  if ([200, 201].includes(statusCode)) {
    // 后端返回 code: 0 表示成功
    if (data.code === 0) {
      return Promise.resolve(data.data)
    } else {
      uni.showToast({
        title: data.message || '请求失败',
        icon: 'none'
      })
      return Promise.reject(data)
    }
  } else if (statusCode === 401) {
    // Token 过期，尝试刷新或跳转登录
    clearToken()
    uni.showToast({
      title: '登录已过期，请重新登录',
      icon: 'none'
    })
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/auth/login' })
    }, 1500)
    return Promise.reject(response)
  } else if (statusCode === 403) {
    uni.showToast({
      title: '权限不足',
      icon: 'none'
    })
    return Promise.reject(response)
  } else {
    uni.showToast({
      title: data?.message || '网络错误',
      icon: 'none'
    })
    return Promise.reject(response)
  }
}

// 请求方法
const request = (options) => {
  const config = requestInterceptor({
    url: `${API_BASE_URL}${options.url}`,
    method: options.method || 'GET',
    data: options.data || {},
    timeout: REQUEST_TIMEOUT,
    header: {
      'Content-Type': 'application/json',
      ...options.header
    }
  })

  return new Promise((resolve, reject) => {
    uni.request({
      ...config,
      success: (res) => {
        responseInterceptor(res)
          .then(resolve)
          .catch(reject)
      },
      fail: (err) => {
        console.error('请求失败:', err)
        uni.showToast({
          title: '网络连接失败',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

// 便捷方法
export const get = (url, data) => request({ url, method: 'GET', data })
export const post = (url, data) => request({ url, method: 'POST', data })
export const put = (url, data) => request({ url, method: 'PUT', data })
export const del = (url, data) => request({ url, method: 'DELETE', data })

export default request

