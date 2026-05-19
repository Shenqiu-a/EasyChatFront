import { ref } from 'vue'
import { getCaptchaWord, refreshCaptcha } from '@/api/verification'
import { generateWordLayouts } from '@/utils/captchaCanvas'

export function useCaptcha(businessType) {
  const captchaId = ref('')
  const captchaWord = ref([])
  const wordLayouts = ref([])
  const tips = ref('')
  const selectedWords = ref([])
  const loading = ref(false)
  const errorMsg = ref('')

  function applyCaptchaData(data) {
    captchaId.value = data.captchaId
    const words = data.captchaWord ?? []
    captchaWord.value = words
    tips.value = data.tips ?? ''
    wordLayouts.value = generateWordLayouts(words.length)
  }

  async function loadCaptcha() {
    loading.value = true
    errorMsg.value = ''
    selectedWords.value = []
    try {
      const data = await getCaptchaWord(businessType)
      applyCaptchaData(data)
    } catch (err) {
      errorMsg.value = err.message || '获取验证码失败'
    } finally {
      loading.value = false
    }
  }

  async function handleRefresh() {
    if (!captchaId.value) {
      await loadCaptcha()
      return
    }
    loading.value = true
    errorMsg.value = ''
    selectedWords.value = []
    try {
      const data = await refreshCaptcha(captchaId.value, businessType)
      applyCaptchaData(data)
    } catch (err) {
      errorMsg.value = err.message || '刷新验证码失败'
    } finally {
      loading.value = false
    }
  }

  function selectWord(word) {
    if (selectedWords.value.length >= 2) return
    if (selectedWords.value.includes(word)) return
    selectedWords.value = [...selectedWords.value, word]
  }

  function resetSelection() {
    selectedWords.value = []
  }

  function getCaptchaPayload() {
    return {
      captchaId: captchaId.value,
      captcha: [...selectedWords.value],
    }
  }

  function isCaptchaComplete() {
    return captchaId.value && selectedWords.value.length === 2
  }

  return {
    captchaId,
    captchaWord,
    wordLayouts,
    tips,
    selectedWords,
    loading,
    errorMsg,
    loadCaptcha,
    handleRefresh,
    selectWord,
    resetSelection,
    getCaptchaPayload,
    isCaptchaComplete,
  }
}
