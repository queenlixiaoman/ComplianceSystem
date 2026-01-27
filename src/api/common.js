/**
 * 通用接口
 */
import { get, post } from './request'
import { API_BASE_URL } from '@/config'

// 获取行业列表
export const getIndustries = () => get('/common/industries')

// 上传文件
export const uploadFile = (filePath, type = 'image') => {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: `${API_BASE_URL}/common/upload`,
      filePath,
      name: 'file',
      formData: { type },
      header: {
        'Authorization': `Bearer ${uni.getStorageSync('access_token')}`
      },
      success: (res) => {
        const data = JSON.parse(res.data)
        if (data.code === 0) {
          resolve(data.data)
        } else {
          uni.showToast({ title: data.message || '上传失败', icon: 'none' })
          reject(data)
        }
      },
      fail: (err) => {
        uni.showToast({ title: '上传失败', icon: 'none' })
        reject(err)
      }
    })
  })
}

// 获取 OSS 上传凭证
export const getUploadToken = () => get('/common/upload-token')

// 选择并上传图片
export const chooseAndUploadImage = (count = 1) => {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: async (chooseRes) => {
        try {
          const uploadResults = []
          for (const filePath of chooseRes.tempFilePaths) {
            const result = await uploadFile(filePath, 'image')
            uploadResults.push(result.url)
          }
          resolve(uploadResults)
        } catch (err) {
          reject(err)
        }
      },
      fail: reject
    })
  })
}
