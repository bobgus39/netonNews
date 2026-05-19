import { useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Spinner } from '@heroui/react'
import { useArticle } from '../hooks/useArticles'
import { formatDate, getImageUrl } from '../utils/helpers'

// Wrap text into lines that fit maxWidth; stops at maxLines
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

export default function SocialCardPage() {
  const { slug } = useParams()
  const { article, loading } = useArticle(slug)
  const cardRef = useRef(null)
  const [downloading, setDownloading] = useState(false)
  const [cardStyle, setCardStyle] = useState('dark')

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

      // ── 1. Imagen de fondo ──────────────────────────────────────────
      const rawUrl = getImageUrl(article.image_url)
      const apiBase = import.meta.env.VITE_API_BASE_URL ?? ''
      const proxyUrl = rawUrl?.startsWith('http')
        ? `${apiBase}/api/proxy-image?url=${encodeURIComponent(rawUrl)}`
        : rawUrl

      if (proxyUrl) {
        const resp = await fetch(proxyUrl)
        if (!resp.ok) throw new Error(`No se pudo cargar la imagen (${resp.status})`)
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
          img.onerror = () => { URL.revokeObjectURL(blobUrl); reject(new Error('Imagen no cargó')) }
          img.src = blobUrl
        })
      } else {
        ctx.fillStyle = cardStyle === 'brand' ? '#e11d48' : '#0f172a'
        ctx.fillRect(0, 0, SIZE, SIZE)
      }

      // ── 2. Gradiente overlay ────────────────────────────────────────
      const grad = ctx.createLinearGradient(0, SIZE * 0.12, 0, SIZE)
      grad.addColorStop(0, 'rgba(0,0,0,0)')
      grad.addColorStop(0.42, 'rgba(0,0,0,0.72)')
      grad.addColorStop(1, 'rgba(0,0,0,0.94)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, SIZE, SIZE)

      const pad = 64
      let y = SIZE - 64

      // ── 3. Barra inferior: logo + fecha ────────────────────────────
      ctx.fillStyle = '#e11d48'
      roundRect(ctx, pad, y - 38, 38, 38, 8)
      ctx.fill()
      ctx.fillStyle = 'white'
      ctx.font = 'bold 22px Inter, system-ui, sans-serif'
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'
      ctx.fillText('N', pad + 11, y - 19)

      ctx.font = 'bold 20px Inter, system-ui, sans-serif'
      ctx.fillStyle = 'white'
      ctx.fillText('NetonNews', pad + 50, y - 19)

      ctx.fillStyle = 'rgba(255,255,255,0.6)'
      ctx.font = '17px Inter, system-ui, sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(formatDate(article.published_at), SIZE - pad, y - 19)
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'

      // línea separadora
      y -= 54
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(pad, y)
      ctx.lineTo(SIZE - pad, y)
      ctx.stroke()
      y -= 28

      // ── 4. Resumen completo ─────────────────────────────────────────
      if (article.summary) {
        ctx.fillStyle = 'rgba(255,255,255,0.80)'
        ctx.font = '24px Inter, system-ui, sans-serif'
        const sumLines = wrapText(ctx, article.summary, SIZE - pad * 2, 8)
        for (let i = sumLines.length - 1; i >= 0; i--) {
          ctx.fillText(sumLines[i], pad, y)
          y -= 36
        }
        y -= 14
      }

      // ── 5. Título (máx 4 líneas) ────────────────────────────────────
      ctx.fillStyle = 'white'
      ctx.font = 'bold 52px Merriweather, Georgia, serif'
      const titleLines = wrapText(ctx, article.title, SIZE - pad * 2, 4)
      for (let i = titleLines.length - 1; i >= 0; i--) {
        ctx.fillText(titleLines[i], pad, y)
        y -= 68
      }
      y -= 20

      // ── 6. Pill de categoría ────────────────────────────────────────
      if (article.category) {
        const catText = article.category.name.toUpperCase()
        ctx.font = 'bold 17px Inter, system-ui, sans-serif'
        const catW = ctx.measureText(catText).width + 32
        ctx.fillStyle = '#e11d48'
        roundRect(ctx, pad, y - 34, catW, 34, 999)
        ctx.fill()
        ctx.fillStyle = 'white'
        ctx.fillText(catText, pad + 16, y - 9)
      }

      // ── Descarga ────────────────────────────────────────────────────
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

  const styles = ['dark', 'light', 'brand']
  const styleLabels = { dark: 'Oscuro', light: 'Claro', brand: 'Marca' }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Card para Instagram</h1>
            <p className="text-sm text-gray-500">Formato 1:1 · 1080 × 1080 px</p>
          </div>
          <Link to={`/noticia/${slug}`} className="text-sm text-gray-500 hover:text-gray-700 underline">← Volver</Link>
        </div>

        {/* Selector de estilo */}
        <div className="flex gap-2 mb-6">
          {styles.map(s => (
            <button key={s} onClick={() => setCardStyle(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${cardStyle === s ? 'bg-brand-600 text-white shadow' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
              {styleLabels[s]}
            </button>
          ))}
        </div>

        {/* Preview de la card */}
        <div className="flex justify-center mb-6">
          <div ref={cardRef}
            style={{ width: '540px', height: '540px', position: 'relative', overflow: 'hidden', flexShrink: 0, borderRadius: '16px' }}>
            {imgUrl
              ? <img src={imgUrl} alt={article.title}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              : <div style={{ position: 'absolute', inset: 0, background: cardStyle === 'brand' ? 'linear-gradient(135deg,#e11d48,#7c3aed)' : cardStyle === 'light' ? '#f8fafc' : '#0f172a' }} />
            }
            <div style={{ position: 'absolute', inset: 0, background: cardStyle === 'light' ? 'linear-gradient(to top,rgba(255,255,255,.97) 55%,rgba(255,255,255,.6) 75%,transparent)' : 'linear-gradient(to top,rgba(0,0,0,.92) 55%,rgba(0,0,0,.3) 80%,transparent)' }} />
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '32px', color: cardStyle === 'light' ? '#0f172a' : '#ffffff' }}>
              {article.category && (
                <div style={{ display: 'inline-block', background: '#e11d48', color: 'white', fontSize: '11px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', padding: '4px 12px', borderRadius: '999px', marginBottom: '12px' }}>
                  {article.category.name}
                </div>
              )}
              <p style={{ fontSize: '22px', fontWeight: 900, lineHeight: 1.25, marginBottom: '12px', fontFamily: 'Merriweather,Georgia,serif' }}>{article.title}</p>
              {article.summary && (
                <p style={{ fontSize: '14px', lineHeight: 1.5, opacity: .85, marginBottom: '16px' }}>{article.summary}</p>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${cardStyle === 'light' ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.15)'}`, paddingTop: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '28px', height: '28px', background: '#e11d48', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: 'white', fontWeight: 900, fontSize: '13px' }}>N</span>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '14px' }}>NetonNews</span>
                </div>
                <span style={{ fontSize: '12px', opacity: .65 }}>{formatDate(article.published_at)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <button onClick={handleDownload} disabled={downloading}
            className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-60">
            {downloading
              ? <><Spinner size="sm" /><span>Generando...</span></>
              : '⬇ Descargar PNG (1080 × 1080)'}
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-3">
          La imagen se descarga a 1080 × 1080 px, ideal para Instagram y redes sociales.
        </p>
      </div>
    </div>
  )
}
