/**
 * 权限控制工具
 */

/**
 * 获取当前用户信息
 */
export const getUserInfo = () => {
  return uni.getStorageSync('user_info') || null
}

/**
 * 判断是否具有某个角色
 * @param {string|string[]} roles 角色名或角色名数组
 */
export const hasRole = (roles) => {
  const userInfo = getUserInfo()
  if (!userInfo) return false
  
  if (Array.isArray(roles)) {
    return roles.includes(userInfo.role)
  }
  return userInfo.role === roles
}

/**
 * 判断是否具有某个权限
 * @param {string} permission 权限标识符
 */
export const hasPermission = (permission) => {
  const userInfo = getUserInfo()
  if (!userInfo) return false
  
  // 管理员具有所有权限
  if (userInfo.role === 'company_admin' || userInfo.role === 'super_admin') {
    return true
  }
  
  const permissions = userInfo.permissions || []
  return permissions.includes(permission) || permissions.includes('*')
}

/**
 * 角色常量
 */
export const ROLES = {
  ADMIN: 'company_admin',
  MANAGER: 'store_manager',
  INSPECTOR: 'inspector'
}
