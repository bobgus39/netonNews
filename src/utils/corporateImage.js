const GRADIENTS = {
  red:    ['#3b0000', '#991b1b'],
  blue:   ['#020617', '#1e3a8a'],
  green:  ['#022c22', '#065f46'],
  yellow: ['#1c1400', '#92400e'],
  purple: ['#1a0038', '#5b21b6'],
  orange: ['#1c0a00', '#9a3412'],
  pink:   ['#500724', '#9f1239'],
  gray:   ['#111827', '#374151'],
}

const ACCENTS = {
  red:    '#fca5a5',
  blue:   '#93c5fd',
  green:  '#6ee7b7',
  yellow: '#fde68a',
  purple: '#d8b4fe',
  orange: '#fdba74',
  pink:   '#fbcfe8',
  gray:   '#d1d5db',
}

function drawSpaced(ctx, text, centerX, y, spacing) {
  const chars = text.split('')
  const totalW = chars.reduce((s, c) => s + ctx.measureText(c).width, 0) + spacing * (chars.length - 1)
  let x = centerX - totalW / 2
  ctx.textAlign = 'left'
  for (const ch of chars) {
    ctx.fillText(ch, x, y)
    x += ctx.measureText(ch).width + spacing
  }
}

export async function generateCorporateImage(category) {
  const W = 1200, H = 675
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  const color  = category?.color || 'gray'
  const [from, to] = GRADIENTS[color] || GRADIENTS.gray
  const accent = ACCENTS[color]  || ACCENTS.gray

  // 1. Gradient background
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, from)
  bg.addColorStop(1, to)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // 2. Dot pattern
  ctx.save()
  ctx.globalAlpha = 0.05
  ctx.fillStyle = 'white'
  for (let px = 9; px < W; px += 18) {
    for (let py = 9; py < H; py += 18) {
      ctx.beginPath()
      ctx.arc(px, py, 1, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()

  // 3. Bottom shadow
  const shadow = ctx.createLinearGradient(0, H * 0.45, 0, H)
  shadow.addColorStop(0, 'rgba(0,0,0,0)')
  shadow.addColorStop(1, 'rgba(0,0,0,0.55)')
  ctx.fillStyle = shadow
  ctx.fillRect(0, 0, W, H)

  // 4. Large "N"
  ctx.save()
  ctx.globalAlpha = 0.18
  ctx.fillStyle = accent
  ctx.font = 'bold 440px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('N', W / 2, H * 0.40)

  // 5. NETONNEWS spaced
  ctx.font = 'bold 44px Inter, system-ui, sans-serif'
  ctx.globalAlpha = 0.13
  ctx.textBaseline = 'top'
  drawSpaced(ctx, 'NETONNEWS', W / 2, H * 0.40 + 230, 16)
  ctx.restore()

  // 6. Category pill (bottom-left)
  if (category?.name) {
    const pad = 48
    const label = category.name.toUpperCase()
    ctx.font = 'bold 22px Inter, system-ui, sans-serif'
    ctx.textBaseline = 'middle'
    const tw = ctx.measureText(label).width
    const ph = 44, pr = 999
    const px = pad, py = H - pad - ph
    const pw = tw + 40

    ctx.beginPath()
    ctx.roundRect(px, py, pw, ph, pr)
    ctx.fillStyle = accent
    ctx.globalAlpha = 0.9
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = '#0f172a'
    ctx.textAlign = 'left'
    ctx.fillText(label, px + 20, py + ph / 2)
  }

  // 7. Brand logo (bottom-right)
  const pad = 48
  ctx.font = 'bold 26px Inter, system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.fillText('NetonNews', W - pad, H - pad - 16)

  return new Promise(resolve => {
    canvas.toBlob(blob => {
      const file = new File([blob], `corporativa-${category?.slug || 'news'}.png`, { type: 'image/png' })
      resolve({ file, preview: URL.createObjectURL(blob) })
    }, 'image/png')
  })
}
