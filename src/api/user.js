import { request } from '@/utils/request'
import { formatPhoneForBackend } from '@/utils/phone'

/** 根据输入自动识别：含 @ 视为邮箱，否则视为手机号 */
export function detectAccountType(account) {
  return account.trim().includes('@') ? 'email' : 'phone'
}

/**
 * 构建登录请求体：手机号与邮箱二选一，互不包含另一字段
 */
export function buildLoginPayload({ account, password, captchaId, captcha }) {
  const payload = { password, captchaId, captcha }
  const trimmed = account.trim()

  if (detectAccountType(trimmed) === 'email') {
    payload.email = trimmed
  } else {
    payload.cellPhone = formatPhoneForBackend(trimmed)
  }

  return payload
}

export function login(data) {
  return request('/api/user/login', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function register(data) {
  return request('/api/user/register', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
