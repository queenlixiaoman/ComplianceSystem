<template>
  <view class="login-page">
    <!-- Logo 区域 -->
    <view class="logo-section">
      <view class="logo">📋</view>
      <text class="app-name">合规检查台账</text>
      <text class="app-desc">企业合规证据生成系统</text>
    </view>
    
    <!-- 登录表单 -->
    <view class="login-form">
      <!-- 登录方式切换 -->
      <view class="login-tabs">
        <view 
          class="tab-item" 
          :class="{ active: loginMode === 'sms' }"
          @click="loginMode = 'sms'"
        >
          验证码登录
        </view>
        <view 
          class="tab-item" 
          :class="{ active: loginMode === 'password' }"
          @click="loginMode = 'password'"
        >
          密码登录
        </view>
      </view>
      
      <!-- 手机号输入 -->
      <view class="input-group">
        <text class="input-prefix">+86</text>
        <input 
          type="number" 
          v-model="phone" 
          placeholder="请输入手机号" 
          maxlength="11"
          class="input-field"
        />
      </view>
      
      <!-- 验证码输入（验证码模式） -->
      <view class="input-group" v-if="loginMode === 'sms'">
        <input 
          type="number" 
          v-model="code" 
          placeholder="请输入验证码" 
          maxlength="6"
          class="input-field code-input"
        />
        <view 
          class="code-btn" 
          :class="{ disabled: countdown > 0 || !isPhoneValid }"
          @click="sendCode"
        >
          {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
        </view>
      </view>
      
      <!-- 密码输入（密码模式） -->
      <view class="input-group" v-if="loginMode === 'password'">
        <input 
          :type="showPassword ? 'text' : 'password'" 
          v-model="password" 
          placeholder="请输入密码" 
          class="input-field"
        />
        <view class="eye-btn" @click="showPassword = !showPassword">
          {{ showPassword ? '🙈' : '👁️' }}
        </view>
      </view>
      
      <!-- 登录按钮 -->
      <button 
        class="login-btn" 
        :class="{ disabled: !canLogin }"
        :loading="loading"
        @click="handleLogin"
      >
        {{ loading ? '登录中...' : '登录' }}
      </button>
      
      <!-- 提示信息 -->
      <view class="tips" v-if="loginMode === 'sms'">
        <text class="tip-text">开发环境验证码：888888</text>
      </view>
      <view class="tips" v-else>
        <text class="tip-text">开发环境密码：123456</text>
      </view>
      
      <view class="register-link">
        <text class="link-text">还没有账号？</text>
        <text class="link-action" @click="goToRegister">立即注册</text>
      </view>
    </view>
    
    <!-- 底部协议 -->
    <view class="agreement">
      <text class="agree-text">登录即表示同意</text>
      <text class="link">《用户协议》</text>
      <text class="agree-text">和</text>
      <text class="link">《隐私政策》</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { sendSmsCode, loginByPhone, loginByPassword, isLoggedIn } from '@/api/auth'

// 登录模式
const loginMode = ref('sms') // 'sms' | 'password'

// 表单数据
const phone = ref('')
const code = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const countdown = ref(0)

// 手机号验证
const isPhoneValid = computed(() => {
  return /^1[3-9]\d{9}$/.test(phone.value)
})

// 是否可以登录
const canLogin = computed(() => {
  if (!isPhoneValid.value || loading.value) return false
  
  if (loginMode.value === 'sms') {
    return code.value.length === 6
  } else {
    return password.value.length >= 6
  }
})

// 发送验证码
const sendCode = async () => {
  if (countdown.value > 0 || !isPhoneValid.value) return
  
  try {
    await sendSmsCode({ phone: phone.value, type: 'login' })
    uni.showToast({ title: '验证码已发送', icon: 'success' })
    
    // 开始倒计时
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (err) {
    console.error('发送验证码失败:', err)
  }
}

// 登录
const handleLogin = async () => {
  if (!canLogin.value) return
  
  loading.value = true
  try {
    let result
    
    if (loginMode.value === 'sms') {
      // 验证码登录
      result = await loginByPhone({
        phone: phone.value,
        code: code.value
      })
    } else {
      // 密码登录
      result = await loginByPassword({
        phone: phone.value,
        password: password.value
      })
    }
    
    console.log('登录API返回:', result)
    
    loading.value = false
    uni.showToast({ title: '登录成功', icon: 'success' })
    
    // 延迟跳转到首页
    setTimeout(() => {
      goToHome()
    }, 500)
    
  } catch (err) {
    console.error('登录失败:', err)
    loading.value = false
    uni.showToast({ title: err.message || '登录失败', icon: 'none' })
  }
}

// 跳转到首页
const goToHome = () => {
  // 尝试 uni API
  uni.reLaunch({
    url: '/pages/index/index',
    success: () => console.log('跳转成功'),
    fail: (err) => {
      console.error('uni.reLaunch 失败:', err)
      // 备用：直接刷新到根路径
      location.href = '/'
    }
  })
}

// 跳转到注册页
const goToRegister = () => {
  uni.navigateTo({ url: '/pages/auth/register' })
}

// 页面加载时检查是否已登录
const checkLogin = () => {
  if (isLoggedIn()) {
    goToHome()
  }
}

// 初始化
checkLogin()
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #4A90E2 0%, #357ABD 100%);
  padding: 0 48rpx;
  display: flex;
  flex-direction: column;
}

.logo-section {
  padding-top: 160rpx;
  text-align: center;
  
  .logo {
    width: 160rpx;
    height: 160rpx;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 80rpx;
    margin: 0 auto 32rpx;
  }
  
  .app-name {
    display: block;
    font-size: 48rpx;
    font-weight: bold;
    color: #fff;
    margin-bottom: 16rpx;
  }
  
  .app-desc {
    display: block;
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.login-form {
  margin-top: 80rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 40rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  
  .form-title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 48rpx;
    text-align: center;
  }
}

.login-tabs {
  display: flex;
  margin-bottom: 40rpx;
  border-bottom: 2rpx solid #f0f0f0;
  
  .tab-item {
    flex: 1;
    text-align: center;
    padding: 20rpx 0;
    font-size: 30rpx;
    color: #999;
    position: relative;
    
    &.active {
      color: #4A90E2;
      font-weight: 600;
      
      &::after {
        content: '';
        position: absolute;
        bottom: -2rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 60rpx;
        height: 4rpx;
        background: #4A90E2;
        border-radius: 2rpx;
      }
    }
  }
}

.eye-btn {
  font-size: 36rpx;
  padding: 0 16rpx;
}

.input-group {
  display: flex;
  align-items: center;
  border-bottom: 2rpx solid #eee;
  margin-bottom: 32rpx;
  padding: 16rpx 0;
  
  .input-prefix {
    font-size: 32rpx;
    color: #333;
    margin-right: 16rpx;
    padding-right: 16rpx;
    border-right: 2rpx solid #eee;
  }
  
  .input-field {
    flex: 1;
    font-size: 32rpx;
    color: #333;
  }
  
  .code-input {
    width: 280rpx;
  }
  
  .code-btn {
    font-size: 28rpx;
    color: #4A90E2;
    padding: 12rpx 24rpx;
    border: 2rpx solid #4A90E2;
    border-radius: 32rpx;
    white-space: nowrap;
    
    &.disabled {
      color: #999;
      border-color: #ddd;
    }
  }
}

.login-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #4A90E2, #357ABD);
  border-radius: 48rpx;
  color: #fff;
  font-size: 34rpx;
  font-weight: 600;
  border: none;
  margin-top: 32rpx;
  
  &.disabled {
    background: #ccc;
  }
  
  &::after {
    border: none;
  }
}

.tips {
  margin-top: 24rpx;
  text-align: center;
  
  .tip-text {
    font-size: 24rpx;
    color: #999;
  }
}

.agreement {
  position: fixed;
  bottom: 60rpx;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  
  .agree-text {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.8);
  }
  
  .link {
    font-size: 24rpx;
    color: #fff;
  }
}

.register-link {
  margin-top: 32rpx;
  text-align: center;
  
  .link-text {
    font-size: 26rpx;
    color: #999;
  }
  
  .link-action {
    font-size: 26rpx;
    color: #2979ff;
    margin-left: 8rpx;
  }
}
</style>
