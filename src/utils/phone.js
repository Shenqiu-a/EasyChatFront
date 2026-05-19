import { parsePhoneNumberFromString } from 'libphonenumber-js'

/** 从浏览器语言推断默认地区，如 zh-CN → CN */
export function getDefaultRegion() {
  const locale = navigator.language || 'zh-CN'
  const region = locale.split('-')[1]
  return region ? region.toUpperCase() : 'CN'
}

/**
 * 解析手机号并格式化为 E.164（如中国 +8613812345678）
 * @param {string} phone
 * @param {string} [defaultRegion]
 * @returns {string}
 */
export function formatPhoneForBackend(phone, defaultRegion = getDefaultRegion()) {
  const cleaned = phone.trim().replace(/[\s\-()]/g, '')
  if (!cleaned) {
    throw new Error('请输入手机号')
  }

  let parsed =
    parsePhoneNumberFromString(cleaned, defaultRegion) ||
    parsePhoneNumberFromString(cleaned.startsWith('+') ? cleaned : `+${cleaned}`)

  if (!parsed?.isValid()) {
    throw new Error('手机号格式不正确，请检查号码或国家/地区')
  }

  return parsed.format('E.164')
}
