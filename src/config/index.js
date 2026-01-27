/**
 * 应用配置
 */

// 环境判断
const isDev = process.env.NODE_ENV === 'development'

// API 基础地址
// 开发环境使用本地后端，生产环境使用线上地址
export const API_BASE_URL = isDev
  ? 'http://localhost:3000'
  : 'https://api.your-domain.com'  // TODO: 替换为实际域名

// 请求超时时间
export const REQUEST_TIMEOUT = 30000

// 文件上传配置
export const UPLOAD_CONFIG = {
  maxSize: 10 * 1024 * 1024, // 10MB
  allowTypes: ['image/jpeg', 'image/png', 'image/webp'],
}

// 应用信息
export const APP_INFO = {
  name: '合规检查台账',
  version: '1.0.0',
  description: '企业合规证据生成系统',
}

export default {
  API_BASE_URL,
  REQUEST_TIMEOUT,
  UPLOAD_CONFIG,
  APP_INFO,
}
