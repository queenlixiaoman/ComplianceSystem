<template>
  <view class="register-page">
    <!-- 进度指示器 -->
    <view class="progress-bar">
      <view class="progress-step" :class="{ active: step >= 1, done: step > 1 }">
        <text class="step-num">1</text>
        <text class="step-text">选择行业</text>
      </view>
      <view class="progress-line" :class="{ active: step > 1 }"></view>
      <view class="progress-step" :class="{ active: step >= 2, done: step > 2 }">
        <text class="step-num">2</text>
        <text class="step-text">企业信息</text>
      </view>
      <view class="progress-line" :class="{ active: step > 2 }"></view>
      <view class="progress-step" :class="{ active: step >= 3 }">
        <text class="step-num">3</text>
        <text class="step-text">验证注册</text>
      </view>
    </view>
    
    <!-- 步骤1：选择行业 -->
    <view class="step-content" v-if="step === 1">
      <view class="step-title">选择您的行业</view>
      <view class="step-desc">我们将为您推荐适合的检查模板</view>
      
      <view class="industry-grid">
        <view 
          class="industry-item" 
          v-for="industry in industries" 
          :key="industry.id"
          :class="{ selected: form.industryId === industry.id }"
          @click="selectIndustry(industry)"
        >
          <text class="industry-icon">{{ industry.icon }}</text>
          <text class="industry-name">{{ industry.name }}</text>
        </view>
      </view>
      
      <button class="next-btn" :disabled="!form.industryId" @click="nextStep">
        下一步
      </button>
    </view>
    
    <!-- 步骤2：填写企业信息 -->
    <view class="step-content" v-if="step === 2">
      <view class="step-title">填写企业信息</view>
      <view class="step-desc">请确保信息准确，便于后续联系</view>
      
      <view class="form-section">
        <view class="form-item">
          <text class="form-label">企业名称</text>
          <input 
            v-model="form.companyName" 
            placeholder="请输入企业全称"
            class="form-input"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">联系人</text>
          <input 
            v-model="form.contactName" 
            placeholder="请输入联系人姓名"
            class="form-input"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">手机号</text>
          <input 
            v-model="form.contactPhone" 
            type="number"
            placeholder="请输入手机号"
            maxlength="11"
            class="form-input"
          />
        </view>
      </view>
      
      <view class="btn-group">
        <button class="prev-btn" @click="prevStep">上一步</button>
        <button class="next-btn" :disabled="!canNext2" @click="nextStep">下一步</button>
      </view>
    </view>
    
    <!-- 步骤3：验证注册 -->
    <view class="step-content" v-if="step === 3">
      <view class="step-title">验证手机号</view>
      <view class="step-desc">我们已向 {{ maskedPhone }} 发送验证码</view>
      
      <view class="form-section">
        <view class="form-item code-item">
          <input 
            v-model="form.smsCode" 
            type="number"
            placeholder="请输入验证码"
            maxlength="6"
            class="form-input code-input"
          />
          <view 
            class="code-btn" 
            :class="{ disabled: countdown > 0 }"
            @click="sendCode"
          >
            {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
          </view>
        </view>
      </view>
      
      <view class="trial-info">
        <text class="trial-icon">🎁</text>
        <text class="trial-text">注册即享14天免费试用</text>
      </view>
      
      <view class="btn-group">
        <button class="prev-btn" @click="prevStep">上一步</button>
        <button 
          class="submit-btn" 
          :disabled="!canSubmit"
          :loading="loading"
          @click="handleSubmit"
        >
          {{ loading ? '注册中...' : '完成注册' }}
        </button>
      </view>
    </view>
    
    <!-- 底部 -->
    <view class="footer">
      <text class="footer-text">已有账号？</text>
      <text class="footer-link" @click="goToLogin">立即登录</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { get } from '@/api/request'
import { register } from '@/api/auth'
import { sendSmsCode } from '@/api/auth'

// 当前步骤
const step = ref(1)
const loading = ref(false)
const countdown = ref(0)

// 行业列表
const industries = ref([])

// 表单数据
const form = ref({
  industryId: null,
  companyName: '',
  contactName: '',
  contactPhone: '',
  smsCode: ''
})

// 加载行业列表
const loadIndustries = async () => {
  try {
    const data = await get('/common/industries')
    industries.value = data || []
  } catch (e) {
    console.error('加载行业失败:', e)
    // 默认行业
    industries.value = [
      { id: 1, name: '餐饮', icon: '🍽️' },
      { id: 2, name: '物业', icon: '🏢' },
      { id: 3, name: '培训机构', icon: '📚' },
      { id: 4, name: '工厂', icon: '🏭' },
      { id: 5, name: '医疗', icon: '🏥' }
    ]
  }
}

// 选择行业
const selectIndustry = (industry) => {
  form.value.industryId = industry.id
}

// 手机号脱敏显示
const maskedPhone = computed(() => {
  const phone = form.value.contactPhone
  if (phone.length === 11) {
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
  }
  return phone
})

// 是否可以进入下一步（步骤2）
const canNext2 = computed(() => {
  return form.value.companyName.length >= 2 && 
         form.value.contactName.length >= 2 &&
         /^1[3-9]\d{9}$/.test(form.value.contactPhone)
})

// 是否可以提交
const canSubmit = computed(() => {
  return form.value.smsCode.length === 6 && !loading.value
})

// 下一步
const nextStep = () => {
  if (step.value < 3) {
    step.value++
    // 进入步骤3时自动发送验证码
    if (step.value === 3 && countdown.value === 0) {
      sendCode()
    }
  }
}

// 上一步
const prevStep = () => {
  if (step.value > 1) {
    step.value--
  }
}

// 发送验证码
const sendCode = async () => {
  if (countdown.value > 0) return
  
  try {
    await sendSmsCode({ 
      phone: form.value.contactPhone, 
      type: 'register' 
    })
    uni.showToast({ title: '验证码已发送', icon: 'success' })
    
    // 开始倒计时
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (e) {
    console.error('发送验证码失败:', e)
  }
}

// 提交注册
const handleSubmit = async () => {
  if (!canSubmit.value) return
  
  loading.value = true
  try {
    const result = await register({
      industryId: form.value.industryId,
      companyName: form.value.companyName,
      contactName: form.value.contactName,
      contactPhone: form.value.contactPhone,
      smsCode: form.value.smsCode
    })
    
    uni.showToast({ title: '注册成功！', icon: 'success' })
    
    // 跳转到首页
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/index/index' })
    }, 1000)
  } catch (e) {
    console.error('注册失败:', e)
  } finally {
    loading.value = false
  }
}

// 跳转登录
const goToLogin = () => {
  uni.navigateTo({ url: '/pages/auth/login' })
}

onMounted(() => {
  loadIndustries()
})
</script>

<style lang="scss" scoped>
.register-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 30rpx;
}

.progress-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx 20rpx;
  background: #fff;
  border-radius: 20rpx;
  margin-bottom: 30rpx;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  
  .step-num {
    width: 48rpx;
    height: 48rpx;
    border-radius: 50%;
    background: #e0e0e0;
    color: #999;
    font-size: 24rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 8rpx;
  }
  
  .step-text {
    font-size: 22rpx;
    color: #999;
  }
  
  &.active {
    .step-num {
      background: #2979ff;
      color: #fff;
    }
    .step-text {
      color: #2979ff;
    }
  }
  
  &.done {
    .step-num {
      background: #19be6b;
      color: #fff;
    }
  }
}

.progress-line {
  width: 80rpx;
  height: 4rpx;
  background: #e0e0e0;
  margin: 0 16rpx;
  margin-bottom: 30rpx;
  
  &.active {
    background: #2979ff;
  }
}

.step-content {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
}

.step-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 12rpx;
}

.step-desc {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 40rpx;
}

.industry-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  margin-bottom: 40rpx;
}

.industry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30rpx 20rpx;
  background: #f5f7fa;
  border-radius: 16rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s;
  
  &.selected {
    background: #e6f0ff;
    border-color: #2979ff;
  }
  
  .industry-icon {
    font-size: 48rpx;
    margin-bottom: 12rpx;
  }
  
  .industry-name {
    font-size: 26rpx;
    color: #333;
  }
}

.form-section {
  margin-bottom: 40rpx;
}

.form-item {
  margin-bottom: 30rpx;
  
  .form-label {
    font-size: 28rpx;
    color: #333;
    margin-bottom: 12rpx;
    display: block;
  }
  
  .form-input {
    width: 100%;
    height: 88rpx;
    background: #f5f7fa;
    border-radius: 12rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    box-sizing: border-box;
  }
}

.code-item {
  display: flex;
  gap: 20rpx;
  
  .code-input {
    flex: 1;
  }
  
  .code-btn {
    min-width: 180rpx;
    height: 88rpx;
    background: #2979ff;
    color: #fff;
    border-radius: 12rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26rpx;
    
    &.disabled {
      background: #ccc;
    }
  }
}

.trial-info {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx;
  background: linear-gradient(135deg, #fff9e6, #fff3cc);
  border-radius: 12rpx;
  margin-bottom: 40rpx;
  
  .trial-icon {
    font-size: 32rpx;
    margin-right: 12rpx;
  }
  
  .trial-text {
    font-size: 26rpx;
    color: #ff9900;
  }
}

.btn-group {
  display: flex;
  gap: 20rpx;
}

.prev-btn {
  flex: 1;
  height: 88rpx;
  background: #f5f7fa;
  color: #666;
  border-radius: 44rpx;
  font-size: 30rpx;
  border: none;
  
  &::after {
    border: none;
  }
}

.next-btn, .submit-btn {
  flex: 2;
  height: 88rpx;
  background: linear-gradient(135deg, #2979ff, #1e5ed9);
  color: #fff;
  border-radius: 44rpx;
  font-size: 30rpx;
  border: none;
  
  &:disabled {
    background: #ccc;
  }
  
  &::after {
    border: none;
  }
}

.footer {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40rpx;
  
  .footer-text {
    font-size: 26rpx;
    color: #999;
  }
  
  .footer-link {
    font-size: 26rpx;
    color: #2979ff;
    margin-left: 8rpx;
  }
}
</style>
