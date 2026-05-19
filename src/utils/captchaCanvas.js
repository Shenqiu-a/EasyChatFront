export const CAPTCHA_WIDTH = 320
export const CAPTCHA_HEIGHT = 160

/** 柔和主色（第一字） */
const TEXT_COLORS = ['#6b8fc7', '#c9a06e', '#6fad8f', '#c98796', '#9b8fd4', '#6aabb8']
const SHADOW_CHAR_COLOR = 'rgba(148, 163, 184, 0.32)'
const SHADOW_CHAR_DEEP = 'rgba(100, 116, 139, 0.2)'
const FONT = 'bold 26px "Microsoft YaHei", "PingFang SC", sans-serif'

const WORD_BOX_W = 68
const WORD_BOX_H = 50

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

function rectsOverlap(a, b, w, h) {
  return Math.abs(a.x - b.x) < w && Math.abs(a.y - b.y) < h
}

/**
 * 每次获取/刷新验证码时生成随机布局
 * @param {number} count
 */
export function generateWordLayouts(count) {
  const layouts = []
  const marginX = 28
  const marginY = 32
  const maxX = CAPTCHA_WIDTH - marginX - WORD_BOX_W
  const maxY = CAPTCHA_HEIGHT - marginY - WORD_BOX_H

  for (let i = 0; i < count; i++) {
    let placed = false

    for (let attempt = 0; attempt < 100; attempt++) {
      const candidate = {
        x: randomBetween(marginX, maxX),
        y: randomBetween(marginY, maxY),
        rotate: randomBetween(-24, 24),
        charOffsetX: randomBetween(12, 20),
        charOffsetY: randomBetween(6, 14),
        shadowBlur: randomBetween(2, 5),
      }

      if (!layouts.some((l) => rectsOverlap(candidate, l, WORD_BOX_W, WORD_BOX_H))) {
        layouts.push(candidate)
        placed = true
        break
      }
    }

    if (!placed) {
      layouts.push({
        x: marginX + (i % 2) * (WORD_BOX_W + 36) + randomBetween(-8, 8),
        y: marginY + Math.floor(i / 2) * (WORD_BOX_H + 24) + randomBetween(-6, 6),
        rotate: randomBetween(-18, 18),
        charOffsetX: randomBetween(12, 18),
        charOffsetY: randomBetween(6, 12),
        shadowBlur: 3,
      })
    }
  }

  return layouts
}

function splitWord(word) {
  const chars = [...word]
  return [chars[0] ?? '', chars.slice(1).join('') || chars[0] || '']
}

function drawBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, CAPTCHA_WIDTH, CAPTCHA_HEIGHT)
  gradient.addColorStop(0, '#eef2ff')
  gradient.addColorStop(1, '#dbeafe')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CAPTCHA_WIDTH, CAPTCHA_HEIGHT)

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
  ctx.lineWidth = 1
  const lines = [
    [0, 42, CAPTCHA_WIDTH, 58],
    [0, 98, CAPTCHA_WIDTH, 82],
    [0, 128, CAPTCHA_WIDTH, 118],
    [24, 0, 48, CAPTCHA_HEIGHT],
    [180, 0, 210, CAPTCHA_HEIGHT],
  ]
  lines.forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  })
}

/** 双字重叠绘制：先画下方灰色叠影，再画主字，叠影在底层 */
function drawStackedChars(ctx, word, layout, color) {
  const [char1, char2] = splitWord(word)
  ctx.font = FONT

  const ox = layout.charOffsetX
  const oy = layout.charOffsetY

  const shadowSteps = [
    { dx: 5, dy: 6, alpha: 0.06 },
    { dx: 4, dy: 5, alpha: 0.1 },
    { dx: 3, dy: 4, alpha: 0.15 },
  ]

  shadowSteps.forEach(({ dx, dy, alpha }) => {
    ctx.save()
    ctx.shadowColor = `rgba(71, 85, 105, ${alpha})`
    ctx.shadowBlur = layout.shadowBlur + 4
    ctx.fillStyle = `rgba(100, 116, 139, ${alpha + 0.05})`
    ctx.fillText(char2, ox + dx, oy + dy)
    ctx.restore()
  })

  ctx.save()
  ctx.shadowColor = 'rgba(71, 85, 105, 0.16)'
  ctx.shadowBlur = layout.shadowBlur + 2
  ctx.shadowOffsetX = 1
  ctx.shadowOffsetY = 2
  ctx.fillStyle = SHADOW_CHAR_DEEP
  ctx.fillText(char2, ox + 1, oy + 2)
  ctx.restore()

  ctx.fillStyle = SHADOW_CHAR_COLOR
  ctx.fillText(char2, ox, oy)

  ctx.fillStyle = color
  ctx.fillText(char1, 0, 0)
}

/** 蓝色大头针选中标记 */
function drawPinMarker(ctx, pinX, pinY, order) {
  ctx.save()
  ctx.translate(pinX, pinY)

  ctx.fillStyle = '#1d4ed8'
  ctx.strokeStyle = '#1e3a8a'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, 20)
  ctx.lineTo(-5, 8)
  ctx.lineTo(5, 8)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#3b82f6'
  ctx.strokeStyle = '#2563eb'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(0, 0, 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#fff'
  ctx.font = 'bold 11px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(order), 0, 0)

  ctx.restore()
}

function measureWordBox(layout) {
  return {
    x: layout.x - 14,
    y: layout.y - 38,
    width: WORD_BOX_W,
    height: WORD_BOX_H,
  }
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {string[]} words
 * @param {object[]} layouts
 * @param {string[]} selectedWords
 */
export function renderCaptchaCanvas(canvas, words, layouts, selectedWords = []) {
  canvas.width = CAPTCHA_WIDTH
  canvas.height = CAPTCHA_HEIGHT

  const ctx = canvas.getContext('2d')
  drawBackground(ctx)

  const markers = []

  words.forEach((word, index) => {
    const layout = layouts[index]
    if (!layout) return

    const selectedIndex = selectedWords.indexOf(word)
    const isSelected = selectedIndex !== -1
    const color = TEXT_COLORS[index % TEXT_COLORS.length]

    ctx.save()
    ctx.translate(layout.x, layout.y)
    ctx.rotate((layout.rotate * Math.PI) / 180)

    drawStackedChars(ctx, word, layout, color)

    if (isSelected) {
      const pinX = layout.charOffsetX / 2 + 6
      const pinY = -36
      drawPinMarker(ctx, pinX, pinY, selectedIndex + 1)
    }

    ctx.restore()

    markers.push({
      word,
      index,
      ...measureWordBox(layout),
    })
  })

  return markers
}

export function hitTestWord(markers, x, y) {
  for (let i = markers.length - 1; i >= 0; i--) {
    const m = markers[i]
    if (x >= m.x && x <= m.x + m.width && y >= m.y && y <= m.y + m.height) {
      return m.word
    }
  }
  return null
}

export function getCanvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  }
}
