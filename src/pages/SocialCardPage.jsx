import { useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Spinner } from '@heroui/react'
import { useArticle } from '../hooks/useArticles'
import { formatDate, getImageUrl } from '../utils/helpers'

function wrapText(ctx, text, maxWidth, maxLines) {
  const words = text.split(' ')
  const lines = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
    if (lines.length === maxLines) return lines
  }
  if (current && lines.length < maxLines) lines.push(current)
  return lines
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.lineTo(x + w - rad, y)
  ctx.arcTo(x + w, y, x + w, y + rad, rad)
  ctx.lineTo(x + w, y + h - rad)
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad)
  ctx.lineTo(x + rad, y + h)
  ctx.arcTo(x, y + h, x, y + h - rad, rad)
  ctx.lineTo(x, y + rad)
  ctx.arcTo(x, y, x + rad, y, rad)
  ctx.closePath()
}

const THEMES = [
  { id: 'noche',     label: 'Noche',     from: '#0f172a', to: '#1e293b', accent: '#e11d48',  dark: true  },
  { id: 'sangre',    label: 'Sangre',    from: '#3b0000', to: '#991b1b', accent: '#fca5a5',  dark: true  },
  { id: 'oceano',    label: 'Océano',    from: '#020617', to: '#1e3a8a', accent: '#60a5fa',  dark: true  },
  { id: 'bosque',    label: 'Bosque',    from: '#022c22', to: '#065f46', accent: '#34d399',  dark: true  },
  { id: 'violeta',   label: 'Violeta',   from: '#1a0038', to: '#5b21b6', accent: '#c084fc',  dark: true  },
  { id: 'naranja',   label: 'Naranja',   from: '#1c0a00', to: '#9a3412', accent: '#fb923c',  dark: true  },
  { id: 'aurora',    label: 'Aurora',    from: '#0d0017', to: '#4a044e', accent: '#e879f9',  dark: true  },
  { id: 'acero',     label: 'Acero',     from: '#111827', to: '#374151', accent: '#9ca3af',  dark: true  },
  { id: 'dorado',    label: 'Dorado',    from: '#1c1400', to: '#92400e', accent: '#fbbf24',  dark: true  },
  { id: 'claro',     label: 'Claro',     from: '#f1f5f9', to: '#e2e8f0', accent: '#e11d48',  dark: false },
]

export default function SocialCardPage() {
  const { slug } = useParams()
  const { article, loading } = useArticle(slug)
  const cardRef = useRef(null)
  const [downloading, setDownloading] = useState(false)
  const [useImage, setUseImage] = useState(true)
  const [themeId, setThemeId] = useState('noche')

  const theme = THEMES.find(t => t.id === themeId) || THEMES[0]

  const handleDownload = async () => {
    if (!article) return
    setDownloading(true)
    try {
      await document.fonts.ready

      const SIZE = 1080
      const canvas = document.createElement('canvas')
      canvas.width = SIZE
      canvas.height = SIZE
      const ctx = canvas.getContext('2d')

      // ── 1. Fondo ──────────────────────────────────────────────────────
      const rawUrl = getImageUrl(article.image_url)
      const apiBase = import.meta.env.VITE_API_BASE_URL ?? ''
      const proxyUrl = rawUrl?.startsWith('http')
        ? `${apiBase}/api/proxy-image?url=${encodeURIComponent(rawUrl)}`
        : rawUrl

      let imageLoaded = false
      if (useImage && proxyUrl) {
        try {
          const resp = await fetch(proxyUrl)
          if (resp.ok) {
            const blob = await resp.blob()
            const blobUrl = URL.createObjectURL(blob)
            await new Promise((resolve, reject) => {
              const img = new Image()
              img.onload = () => {
                const scale = Math.max(SIZE / img.naturalWidth, SIZE / img.naturalHeight)
                const w = img.naturalWidth * scale
                const h = img.naturalHeight * scale
                ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h)
                URL.revokeObjectURL(blobUrl)
                resolve()
              }
              img.onerror = () => { URL.revokeObjectURL(blobUrl); reject() }
              img.src = blobUrl
            })
            imageLoaded = true
          }
        } catch {}
      }

      if (!imageLoaded) {
        const bgGrad = ctx.createLinearGradient(0, 0, SIZE, SIZE)
        bgGrad.addColorStop(0, theme.from)
        bgGrad.addColorStop(1, theme.to)
        ctx.fillStyle = bgGrad
        ctx.fillRect(0, 0, SIZE, SIZE)
      }

      // ── 2. Overlay ────────────────────────────────────────────────────
      const overlay = ctx.createLinearGradient(0, imageLoaded ? SIZE * 0.12 : SIZE * 0.3, 0, SIZE)
      if (imageLoaded) {
        overlay.addColorStop(0, 'rgba(0,0,0,0)')
        overlay.addColorStop(0.42, 'rgba(0,0,0,0.72)')
        overlay.addColorStop(1, 'rgba(0,0,0,0.94)')
      } else if (theme.dark) {
        overlay.addColorStop(0, 'rgba(0,0,0,0)')
        overlay.addColorStop(0.5, 'rgba(0,0,0,0.45)')
        overlay.addColorStop(1, 'rgba(0,0,0,0.72)')
      } else {
        overlay.addColorStop(0, 'rgba(255,255,255,0)')
        overlay.addColorStop(0.4, 'rgba(255,255,255,0.75)')
        overlay.addColorStop(1, 'rgba(255,255,255,0.97)')
      }
      ctx.fillStyle = overlay
      ctx.fillRect(0, 0, SIZE, SIZE)

      const textColor = theme.dark || imageLoaded ? 'white' : '#0f172a'
      const subTextColor = theme.dark || imageLoaded ? 'rgba(255,255,255,0.78)' : 'rgba(0,0,0,0.55)'
      const lineColor = theme.dark || imageLoaded ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.10)'
      const pad = 64
      let y = SIZE - 64

      // ── 2.5. Logo watermark ───────────────────────────────────────────
      ctx.save()
      const wmAlpha = imageLoaded || theme.dark ? 0.13 : 0.08
      ctx.globalAlpha = wmAlpha
      ctx.fillStyle = theme.accent
      ctx.font = 'bold 520px Inter, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('N', SIZE / 2, SIZE * 0.33)
      ctx.font = 'bold 50px Inter, system-ui, sans-serif'
      ctx.globalAlpha = wmAlpha * 0.75
      ctx.textBaseline = 'top'
      const wmChars = 'NETONNEWS'.split('')
      const wmSpacing = 18
      const wmTotalW = wmChars.reduce((w, c) => w + ctx.measureText(c).width, 0) + wmSpacing * (wmChars.length - 1)
      let wmX = SIZE / 2 - wmTotalW / 2
      const wmY = SIZE * 0.33 + 290
      ctx.textAlign = 'left'
      for (const ch of wmChars) { ctx.fillText(ch, wmX, wmY); wmX += ctx.measureText(ch).width + wmSpacing }
      ctx.restore()

      // ── 3. Barra inferior ─────────────────────────────────────────────
      ctx.fillStyle = theme.accent
      roundRect(ctx, pad, y - 38, 38, 38, 8)
      ctx.fill()
      ctx.fillStyle = theme.dark || imageLoaded ? 'white' : '#0f172a'
      ctx.font = 'bold 22px Inter, system-ui, sans-serif'
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'
      ctx.fillText('N', pad + 11, y - 19)

      ctx.font = 'bold 20px Inter, system-ui, sans-serif'
      ctx.fillStyle = textColor
      ctx.fillText('NetonNews', pad + 50, y - 19)

      ctx.fillStyle = subTextColor
      ctx.font = '17px Inter, system-ui, sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(formatDate(article.published_at), SIZE - pad, y - 19)
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'

      y -= 54
      ctx.strokeStyle = lineColor
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(pad, y)
      ctx.lineTo(SIZE - pad, y)
      ctx.stroke()
      y -= 28

      // ── 4. Resumen ────────────────────────────────────────────────────
      if (article.summary) {
        ctx.fillStyle = subTextColor
        ctx.font = '24px Inter, system-ui, sans-serif'
        const sumLines = wrapText(ctx, article.summary, SIZE - pad * 2, 8)
        for (let i = sumLines.length - 1; i >= 0; i--) {
          ctx.fillText(sumLines[i], pad, y)
          y -= 36
        }
        y -= 14
      }

      // ── 5. Título ─────────────────────────────────────────────────────
      ctx.fillStyle = textColor
      ctx.font = 'bold 52px Merriweather, Georgia, serif'
      const titleLines = wrapText(ctx, article.title, SIZE - pad * 2, 4)
      for (let i = titleLines.length - 1; i >= 0; i--) {
        ctx.fillText(titleLines[i], pad, y)
        y -= 68
      }
      y -= 20

      // ── 6. Pill categoría ─────────────────────────────────────────────
      if (article.category) {
        const catText = article.category.name.toUpperCase()
        ctx.font = 'bold 17px Inter, system-ui, sans-serif'
        const catW = ctx.measureText(catText).width + 32
        ctx.fillStyle = theme.accent
        roundRect(ctx, pad, y - 34, catW, 34, 999)
        ctx.fill()
        ctx.fillStyle = theme.dark || imageLoaded ? 'white' : '#0f172a'
        ctx.fillText(catText, pad + 16, y - 9)
      }

      const link = document.createElement('a')
      link.download = `${slug}-instagram.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (e) {
      console.error('Error generando card:', e)
      alert('Error al generar la imagen: ' + e.message)
    } finally {
      setDownloading(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Spinner size="lg" />
    </div>
  )
  if (!article) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-500 mb-4">Artículo no encontrado</p>
        <Link to="/" className="px-4 py-2 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors">Inicio</Link>
      </div>
    </div>
  )

  const rawUrl = getImageUrl(article.image_url)
  const apiBase = import.meta.env.VITE_API_BASE_URL ?? ''
  const imgUrl = rawUrl?.startsWith('http')
    ? `${apiBase}/api/proxy-image?url=${encodeURIComponent(rawUrl)}`
    : rawUrl

  const showImage = useImage && !!imgUrl
  const overlayStyle = showImage
    ? 'linear-gradient(to top,rgba(0,0,0,.92) 50%,rgba(0,0,0,.3) 78%,transparent)'
    : theme.dark
      ? 'linear-gradient(to top,rgba(0,0,0,.72) 40%,rgba(0,0,0,.3) 65%,transparent)'
      : 'linear-gradient(to top,rgba(255,255,255,.97) 45%,rgba(255,255,255,.6) 70%,transparent)'
  const textColor = showImage || theme.dark ? '#ffffff' : '#0f172a'
  const subColor  = showImage || theme.dark ? 'rgba(255,255,255,0.80)' : 'rgba(0,0,0,0.55)'
  const lineColor = showImage || theme.dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.10)'

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Card para Instagram</h1>
            <p className="text-sm text-gray-500">Formato 1:1 · 1080 × 1080 px</p>
          </div>
          <Link to={`/noticia/${slug}`} className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 underline">← Volver</Link>
        </div>

        {/* Controles */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 mb-5 space-y-5 shadow-sm">

          {/* Toggle imagen */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Imagen de fondo</p>
            <div className="flex gap-2">
              <button onClick={() => setUseImage(true)} disabled={!imgUrl}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${useImage ? 'bg-gray-900 text-white border-gray-900 dark:bg-white dark:text-gray-900 dark:border-white' : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'} disabled:opacity-40 disabled:cursor-not-allowed`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                  <path d="m21 15-5-5L5 21"/>
                </svg>
                Con imagen
              </button>
              <button onClick={() => setUseImage(false)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${!useImage ? 'bg-gray-900 text-white border-gray-900 dark:bg-white dark:text-gray-900 dark:border-white' : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
                  <path d="M8 12h8M12 8v8"/>
                </svg>
                Sin imagen
              </button>
            </div>
            {!imgUrl && <p className="text-xs text-gray-400 mt-2">Este artículo no tiene imagen de portada.</p>}
          </div>

          {/* Paleta de color */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Color</p>
            <div className="flex flex-wrap gap-2">
              {THEMES.map(t => (
                <button key={t.id} onClick={() => setThemeId(t.id)} title={t.label}
                  className={`group relative flex flex-col items-center gap-1`}>
                  <div className={`w-9 h-9 rounded-full transition-all ring-offset-2 ring-offset-white dark:ring-offset-gray-800 ${themeId === t.id ? 'ring-2 ring-gray-900 dark:ring-white scale-110' : 'hover:scale-105'}`}
                    style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})`, border: t.id === 'claro' ? '1px solid #e2e8f0' : 'none' }} />
                  <span className={`text-[10px] font-medium transition-colors ${themeId === t.id ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="flex justify-center mb-5">
          <div ref={cardRef}
            style={{ width: '540px', height: '540px', position: 'relative', overflow: 'hidden', flexShrink: 0, borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>

            {/* Fondo */}
            {showImage
              ? <img src={imgUrl} alt={article.title}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              : <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }} />
            }

            {/* Overlay */}
            <div style={{ position: 'absolute', inset: 0, background: overlayStyle }} />

            {/* Logo watermark */}
            <div style={{
              position: 'absolute', top: '14%', left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center', pointerEvents: 'none', userSelect: 'none',
            }}>
              <div style={{
                fontSize: '200px', fontWeight: 900,
                fontFamily: 'Inter, system-ui, sans-serif',
                color: theme.accent,
                opacity: showImage || theme.dark ? 0.13 : 0.08,
                lineHeight: 1, letterSpacing: '-0.03em',
              }}>N</div>
              <div style={{
                fontSize: '13px', fontWeight: 800,
                fontFamily: 'Inter, system-ui, sans-serif',
                color: theme.accent,
                opacity: showImage || theme.dark ? 0.09 : 0.06,
                letterSpacing: '0.45em', marginTop: '-8px', paddingLeft: '0.45em',
              }}>NETONNEWS</div>
            </div>

            {/* Contenido */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '28px', color: textColor }}>
              {article.category && (
                <div style={{ display: 'inline-block', background: theme.accent, color: theme.dark || showImage ? 'white' : '#0f172a', fontSize: '11px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', padding: '4px 12px', borderRadius: '999px', marginBottom: '10px' }}>
                  {article.category.name}
                </div>
              )}
              <p style={{ fontSize: '21px', fontWeight: 900, lineHeight: 1.25, marginBottom: '10px', fontFamily: 'Merriweather, Georgia, serif' }}>
                {article.title}
              </p>
              {article.summary && (
                <p style={{ fontSize: '13px', lineHeight: 1.5, color: subColor, marginBottom: '14px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {article.summary}
                </p>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${lineColor}`, paddingTop: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '26px', height: '26px', background: theme.accent, borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ color: theme.dark || showImage ? 'white' : '#0f172a', fontWeight: 900, fontSize: '12px' }}>N</span>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '13px' }}>NetonNews</span>
                </div>
                <span style={{ fontSize: '12px', color: subColor }}>{formatDate(article.published_at)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Botón descarga */}
        <div className="flex justify-center gap-3">
          <button onClick={handleDownload} disabled={downloading}
            className="flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-60">
            {downloading
              ? <><Spinner size="sm" /><span>Generando...</span></>
              : <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1m-4-4-4 4m0 0-4-4m4 4V4"/></svg>Descargar PNG (1080 × 1080)</>
            }
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-3">
          Imagen descargada a 1080 × 1080 px, ideal para Instagram y redes sociales.
        </p>
      </div>
    </div>
  )
}
