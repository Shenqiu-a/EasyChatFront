<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import { useCaptcha } from '@/composables/useCaptcha'
import {
  renderCaptchaCanvas,
  hitTestWord,
  getCanvasPoint,
  CAPTCHA_WIDTH,
  CAPTCHA_HEIGHT,
} from '@/utils/captchaCanvas'

const props = defineProps({
  businessType: {
    type: Number,
    required: true,
  },
})

const canvasRef = ref(null)
const markers = ref([])

const {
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
} = useCaptcha(props.businessType)

function redraw() {
  const canvas = canvasRef.value
  if (!canvas || !captchaWord.value.length || !wordLayouts.value.length) return
  markers.value = renderCaptchaCanvas(
    canvas,
    captchaWord.value,
    wordLayouts.value,
    selectedWords.value,
  )
}

function onCanvasClick(event) {
  if (loading.value || selectedWords.value.length >= 2) return

  const canvas = canvasRef.value
  if (!canvas) return

  const { x, y } = getCanvasPoint(canvas, event)
  const word = hitTestWord(markers.value, x, y)
  if (word) {
    selectWord(word)
  }
}

watch([captchaWord, wordLayouts, selectedWords], () => {
  nextTick(redraw)
})

watch(loading, (val) => {
  if (!val) nextTick(redraw)
})

onMounted(() => {
  loadCaptcha()
})

defineExpose({
  getCaptchaPayload,
  isCaptchaComplete,
  resetSelection,
  handleRefresh,
})
</script>

<template>
  <div class="captcha">
    <div class="captcha-header">
      <span class="form-label">验证码</span>
      <button type="button" class="btn-refresh" :disabled="loading" @click="handleRefresh">
        换一张
      </button>
    </div>

    <p v-if="tips" class="captcha-tips">{{ tips }}</p>
    <p v-if="errorMsg" class="captcha-error">{{ errorMsg }}</p>

    <div v-if="loading" class="captcha-loading">加载中...</div>

    <div v-else class="captcha-image-wrap">
      <canvas
        ref="canvasRef"
        class="captcha-canvas"
        :width="CAPTCHA_WIDTH"
        :height="CAPTCHA_HEIGHT"
        role="button"
        tabindex="0"
        aria-label="点击图中文字完成验证码"
        @click="onCanvasClick"
      />
    </div>

    <p v-if="selectedWords.length" class="captcha-selected">
      已选：{{ selectedWords.join(' → ') }}
      <button type="button" class="btn-clear" @click="resetSelection">重选</button>
    </p>
  </div>
</template>

<style scoped>
.captcha {
  margin-top: 0.75rem;
}

.captcha-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333;
}

.btn-refresh {
  font-size: 0.8rem;
  color: #2563eb;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.btn-refresh:disabled {
  color: #999;
  cursor: not-allowed;
}

.captcha-tips {
  font-size: 0.8rem;
  color: #666;
  margin-top: 0.5rem;
}

.captcha-error {
  font-size: 0.8rem;
  color: #dc2626;
  margin-top: 0.35rem;
}

.captcha-loading {
  font-size: 0.85rem;
  color: #999;
  margin-top: 0.75rem;
  text-align: center;
}

.captcha-image-wrap {
  margin-top: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: #f8fafc;
}

.captcha-canvas {
  display: block;
  width: 100%;
  height: auto;
  cursor: crosshair;
  user-select: none;
}

.captcha-selected {
  font-size: 0.8rem;
  color: #333;
  margin-top: 0.5rem;
}

.btn-clear {
  margin-left: 0.5rem;
  font-size: 0.8rem;
  color: #2563eb;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}
</style>
