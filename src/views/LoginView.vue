<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import CaptchaPicker from '@/components/CaptchaPicker.vue'
import { buildLoginPayload, login } from '@/api/user'
import { BUSINESS_TYPE } from '@/constants/businessType'
import { useUserStore } from '@/stores/user'
import '@/assets/auth.css'

const userStore = useUserStore()

const account = ref('')
const password = ref('')
const submitting = ref(false)
const errorMsg = ref('')
const captchaRef = ref(null)

async function handleLogin() {
  errorMsg.value = ''

  const trimmedAccount = account.value.trim()
  if (!trimmedAccount) {
    errorMsg.value = '请输入手机号或邮箱'
    return
  }

  if (!captchaRef.value?.isCaptchaComplete()) {
    errorMsg.value = '请完成验证码选择（依次点击 2 个文字）'
    return
  }

  const { captchaId, captcha } = captchaRef.value.getCaptchaPayload()

  let payload
  try {
    payload = buildLoginPayload({
      account: trimmedAccount,
      password: password.value,
      captchaId,
      captcha,
    })
  } catch (err) {
    errorMsg.value = err.message || '账号格式不正确'
    return
  }

  submitting.value = true
  try {
    const userInfo = await login(payload)
    userStore.setUser(userInfo)
    alert(`欢迎回来，${userInfo.nickName || userInfo.userName}`)
  } catch (err) {
    errorMsg.value = err.message || '登录失败'
    captchaRef.value?.handleRefresh()
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-title">EasyChat</h1>
      <p class="auth-subtitle">欢迎回来，请登录您的账号</p>

      <form class="auth-form" @submit.prevent="handleLogin">
        <label class="form-label" for="login-account">手机号 / 邮箱</label>
        <input
          id="login-account"
          v-model="account"
          type="text"
          class="form-input"
          placeholder="手机号或邮箱（手机号支持 +86 等国际区号）"
          autocomplete="username"
          required
        />

        <label class="form-label" for="login-password">密码</label>
        <input
          id="login-password"
          v-model="password"
          type="password"
          class="form-input"
          placeholder="请输入密码"
          autocomplete="current-password"
          required
        />

        <CaptchaPicker ref="captchaRef" :business-type="BUSINESS_TYPE.LOGIN" />

        <p v-if="errorMsg" class="form-error">{{ errorMsg }}</p>

        <button type="submit" class="btn-primary" :disabled="submitting">
          {{ submitting ? '登录中...' : '登录' }}
        </button>
      </form>

      <p class="auth-footer">
        还没有账号？
        <RouterLink class="link-register" to="/register">注册</RouterLink>
      </p>
    </div>
  </div>
</template>
