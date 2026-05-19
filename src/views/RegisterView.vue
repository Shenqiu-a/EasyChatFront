<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import CaptchaPicker from '@/components/CaptchaPicker.vue'
import { register } from '@/api/user'
import { formatPhoneForBackend } from '@/utils/phone'
import { BUSINESS_TYPE } from '@/constants/businessType'
import '@/assets/auth.css'

const router = useRouter()

const username = ref('')
const cellPhone = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const submitting = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const captchaRef = ref(null)

async function handleRegister() {
  errorMsg.value = ''
  successMsg.value = ''

  if (password.value !== confirmPassword.value) {
    errorMsg.value = '两次输入的密码不一致'
    return
  }

  if (!captchaRef.value?.isCaptchaComplete()) {
    errorMsg.value = '请完成验证码选择（依次点击 2 个文字）'
    return
  }

  const { captchaId, captcha } = captchaRef.value.getCaptchaPayload()

  let formattedPhone
  try {
    formattedPhone = formatPhoneForBackend(cellPhone.value)
  } catch (err) {
    errorMsg.value = err.message || '手机号格式不正确'
    return
  }

  submitting.value = true
  try {
    const msg = await register({
      username: username.value.trim() || undefined,
      cellPhone: formattedPhone,
      email: email.value.trim(),
      password: password.value,
      captchaId,
      captcha,
    })
    successMsg.value = msg || '注册成功'
    setTimeout(() => router.push('/'), 1500)
  } catch (err) {
    errorMsg.value = err.message || '注册失败'
    captchaRef.value?.handleRefresh()
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-title">注册账号</h1>
      <p class="auth-subtitle">创建您的 EasyChat 账号</p>

      <form class="auth-form" @submit.prevent="handleRegister">
        <label class="form-label" for="register-username">用户名（选填）</label>
        <input
          id="register-username"
          v-model="username"
          type="text"
          class="form-input"
          placeholder="不填则使用账号作为昵称"
          autocomplete="username"
        />

        <label class="form-label" for="register-phone">手机号</label>
        <input
          id="register-phone"
          v-model="cellPhone"
          type="tel"
          class="form-input"
          placeholder="请输入手机号（支持 +86 等国际区号）"
          autocomplete="tel"
          required
        />

        <label class="form-label" for="register-email">邮箱</label>
        <input
          id="register-email"
          v-model="email"
          type="email"
          class="form-input"
          placeholder="请输入邮箱"
          autocomplete="email"
          required
        />

        <label class="form-label" for="register-password">密码</label>
        <input
          id="register-password"
          v-model="password"
          type="password"
          class="form-input"
          placeholder="请输入密码"
          autocomplete="new-password"
          required
        />

        <label class="form-label" for="register-confirm-password">确认密码</label>
        <input
          id="register-confirm-password"
          v-model="confirmPassword"
          type="password"
          class="form-input"
          placeholder="请再次输入密码"
          autocomplete="new-password"
          required
        />

        <CaptchaPicker ref="captchaRef" :business-type="BUSINESS_TYPE.REGISTER" />

        <p v-if="errorMsg" class="form-error">{{ errorMsg }}</p>
        <p v-if="successMsg" class="form-success">{{ successMsg }}</p>

        <button type="submit" class="btn-primary" :disabled="submitting">
          {{ submitting ? '注册中...' : '注册' }}
        </button>
      </form>

      <p class="auth-footer">
        已有账号？
        <RouterLink class="link-register" to="/">登录</RouterLink>
      </p>
    </div>
  </div>
</template>
