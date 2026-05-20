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

const SIZES = {
  sm:      { n: 46,  sub: 0,   nTop: '16%', gap: 0   },
  default: { n: 88,  sub: 9,   nTop: '18%', gap: 4   },
  lg:      { n: 168, sub: 13,  nTop: '16%', gap: 6   },
}

export default function ArticlePlaceholder({ category, size = 'default', className = '' }) {
  const color  = category?.color || 'gray'
  const [from, to] = GRADIENTS[color] || GRADIENTS.gray
  const accent = ACCENTS[color] || ACCENTS.gray
  const { n: nSize, sub: subSize, nTop, gap } = SIZES[size] || SIZES.default

  return (
    <div className={`w-full h-full relative overflow-hidden select-none ${className}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>

      {/* Dot pattern */}
      <div className="absolute inset-0" style={{
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }} />

      {/* Overlay suave desde abajo */}
      <div className="absolute inset-0" style={{
        background: 'linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 60%)',
      }} />

      {/* Logo corporativo */}
      <div style={{
        position: 'absolute',
        top: nTop,
        left: '50%',
        transform: 'translateX(-50%)',
        textAlign: 'center',
        pointerEvents: 'none',
        lineHeight: 1,
      }}>
        {/* N grande */}
        <div style={{
          fontSize: `${nSize}px`,
          fontWeight: 900,
          fontFamily: 'Inter, system-ui, sans-serif',
          color: accent,
          opacity: 0.18,
          letterSpacing: '-0.03em',
          lineHeight: 1,
        }}>N</div>

        {/* NETONNEWS — solo en tamaños default y lg */}
        {subSize > 0 && (
          <div style={{
            fontSize: `${subSize}px`,
            fontWeight: 800,
            fontFamily: 'Inter, system-ui, sans-serif',
            color: accent,
            opacity: 0.12,
            letterSpacing: `${size === 'lg' ? 0.38 : 0.3}em`,
            paddingLeft: `${size === 'lg' ? 0.38 : 0.3}em`,
            marginTop: `${gap}px`,
            whiteSpace: 'nowrap',
          }}>NETONNEWS</div>
        )}
      </div>
    </div>
  )
}
