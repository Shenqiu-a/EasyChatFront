import { request } from '@/utils/request'

/** businessType: 1 登录, 2 注册 */
export function getCaptchaWord(businessType) {
  return request('/api/verification/getCaptchaWord', {
    method: 'POST',
    body: JSON.stringify({ businessType }),
  })
}

export function refreshCaptcha(captchaId, businessType) {
  return request('/api/verification/refresh', {
    method: 'POST',
    body: JSON.stringify({ captchaId, businessType }),
  })
}
