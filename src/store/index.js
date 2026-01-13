import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    // 用户信息
    userInfo: null,
    // 登录状态
    isLoggedIn: false,
    // 今日任务数量
    todayTaskCount: 0,
    // 预警数量
    warningCount: 0
  }),

  getters: {
    userName: (state) => state.userInfo?.name || '未登录',
    userRole: (state) => state.userInfo?.role || 'inspector',
    isAdmin: (state) => state.userInfo?.role === 'admin'
  },

  actions: {
    // 设置用户信息
    setUserInfo(info) {
      this.userInfo = info
      this.isLoggedIn = !!info
    },

    // 更新任务数量
    updateTaskCount(count) {
      this.todayTaskCount = count
    },

    // 更新预警数量
    updateWarningCount(count) {
      this.warningCount = count
    },

    // 登出
    logout() {
      this.userInfo = null
      this.isLoggedIn = false
      uni.clearStorageSync()
    }
  }
})
