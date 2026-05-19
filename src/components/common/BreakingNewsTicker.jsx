import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articlesAPI } from '../../services/api'

export default function BreakingNewsTicker() {
  const [articles, setArticles] = useState([])

  useEffect(() => {
    articlesAPI.getLatest(8)
      .then(res => setArticles(res.data.articles || res.data))
      .catch(() => {})
  }, [])

  if (!articles.length) return null

  const tickerText = articles.map(a => a.title).join('   •   ')

  return (
    <div className="bg-brand-600 text-white text-sm overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center">
        <span className="bg-brand-800 px-4 py-1.5 font-bold text-xs uppercase tracking-widest whitespace-nowrap shrink-0">
          Última hora
        </span>
        <div className="overflow-hidden flex-1 relative">
          <div
            className="whitespace-nowrap py-1.5 px-3 animate-[marquee_40s_linear_infinite]"
            style={{ animation: 'marquee 40s linear infinite' }}
          >
            {tickerText}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{tickerText}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
