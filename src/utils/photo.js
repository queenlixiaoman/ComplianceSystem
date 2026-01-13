/**
 * 图片处理工具
 */

// 选择并拍照（强制使用相机）
export const takePhoto = () => {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count: 1,
      sourceType: ['camera'], // 强制使用相机，防止选择相册图片造假
      success: (res) => {
        resolve(res.tempFilePaths[0])
      },
      fail: (err) => {
        uni.showToast({
          title: '拍照失败',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

// 生成图片哈希（简化版，实际可用更复杂算法）
export const generateImageHash = async (imagePath) => {
  return new Promise((resolve) => {
    // 使用 canvas 获取图片数据生成哈希
    // 简化实现：使用时间戳 + 随机数
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 8)
    resolve(`IMG_${timestamp}_${random}`)
  })
}

// 压缩图片
export const compressImage = (imagePath, quality = 80) => {
  return new Promise((resolve, reject) => {
    uni.compressImage({
      src: imagePath,
      quality,
      success: (res) => {
        resolve(res.tempFilePath)
      },
      fail: reject
    })
  })
}

// 获取图片信息
export const getImageInfo = (imagePath) => {
  return new Promise((resolve, reject) => {
    uni.getImageInfo({
      src: imagePath,
      success: resolve,
      fail: reject
    })
  })
}

// 添加水印信息（返回水印文字）
export const generateWatermark = (options = {}) => {
  const {
    time = new Date(),
    location = '',
    inspector = ''
  } = options

  const timeStr = formatTime(time)
  return {
    time: timeStr,
    location: location || '定位中...',
    inspector: inspector || '未知',
    text: `${timeStr} | ${location} | ${inspector}`
  }
}

// 格式化时间
const formatTime = (date) => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  const second = String(d.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}
