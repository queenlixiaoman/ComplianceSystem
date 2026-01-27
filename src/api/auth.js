/**
 * 认证相关接口
 */
import { post, get } from './request'
import { setToken, clearToken } from './request'

// 发送短信验证码
export const sendSmsCode = (data) => post('/auth/sms-code', data)

// 手机号登录
export const loginByPhone = async (data) => {
  const result = await post('/auth/login/phone', data)
  // 登录成功后保存 Token
  if (result.accessToken) {
    setToken(result.accessToken, result.refreshToken)
    // 保存用户信息
    uni.setStorageSync('user_info', result.user)
  }
  return result
}

// 密码登录
export const loginByPassword = async (data) => {
  const result = await post('/auth/login/password', data)
  // 登录成功后保存 Token
  if (result.accessToken) {
    setToken(result.accessToken, result.refreshToken)
    uni.setStorageSync('user_info', result.user)
  }
  return result
}

// 微信登录
export const loginByWechat = async (data) => {
  const result = await post('/auth/login/wechat', data)
  if (result.accessToken) {
    setToken(result.accessToken, result.refreshToken)
    uni.setStorageSync('user_info', result.user)
  }
  return result
}

// 企业注册
export const register = async (data) => {
  const result = await post('/auth/register', data)
  if (result.accessToken) {
    setToken(result.accessToken, result.refreshToken)
  }
  return result
}

// 刷新 Token
export const refreshToken = async () => {
  const refreshTokenValue = uni.getStorageSync('refresh_token')
  if (!refreshTokenValue) {
    throw new Error('No refresh token')
  }
  const result = await post('/auth/refresh', { refreshToken: refreshTokenValue })
  if (result.accessToken) {
    setToken(result.accessToken)
  }
  return result
}

// 退出登录
export const logout = async () => {
  try {
    await post('/auth/logout')
  } catch (e) {
    // 忽略退出登录 API 错误
    console.log('Logout API error (ignored):', e)
  }
  clearToken()
}

// 获取当前用户信息（从缓存）
export const getCurrentUser = () => {
  return uni.getStorageSync('user_info') || null
}

// 判断是否已登录
export const isLoggedIn = () => {
  return !!uni.getStorageSync('access_token')
}
