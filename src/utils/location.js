/**
 * GPS定位工具
 */

// 获取当前位置
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    uni.getLocation({
      type: 'gcj02',
      success: (res) => {
        resolve({
          latitude: res.latitude,
          longitude: res.longitude,
          accuracy: res.accuracy
        })
      },
      fail: (err) => {
        uni.showToast({
          title: '获取定位失败，请检查权限设置',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

// 获取位置地址（逆地理编码）
export const getLocationAddress = async (latitude, longitude) => {
  // 这里需要调用地图API进行逆地理编码
  // 示例返回模拟地址
  return {
    address: '北京市朝阳区XX大厦',
    latitude,
    longitude
  }
}

// 格式化坐标显示
export const formatLocation = (latitude, longitude) => {
  return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
}

// 计算两点距离（米）
export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371000 // 地球半径（米）
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
