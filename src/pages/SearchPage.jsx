import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import ArticleCard from '../components/article/ArticleCard'
import { ArticleCardSkeleton } from '../components/common/LoadingSpinner'
import { articlesAPI } from '../services/api'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [inputValue, setInputValue] = useState(query)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const perPage = 9

  useEffect(() => { setInputValue(query); setPage(1) }, [query])

  useEffect(() => {
    if (!query) { setArticles([]); return }
    setLoading(true)
    articlesAPI.search(query, { page, limit: perPage })
      .then(res => { setArticles(res.data.articles || res.data); setTotal(res.data.pagination?.total || 0) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [query, page])

  const handleSearch = (e) => {
    e.preventDefault()
    if (inputValue.trim()) setSearchParams({ q: inputValue.trim() })
  }

  const pages = Math.ceil(total / perPage)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 font-serif">Buscar noticias</h1>

      <form onSubmit={handleSearch} className="flex gap-3 mb-8 max-w-xl">
        <input
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          placeholder="Buscar..."
          className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-400 border-0"
        />
        <button type="submit" className="px-5 py-2.5 bg-brand-600 text-white rounded-xl font-semibold text-sm hover:bg-brand-700 transition-colors">
          Buscar
        </button>
      </form>

      {query && (
        <p className="text-sm text-gray-500 mb-6">
          {loading ? 'Buscando...' : `${total} resultado${total !== 1 ? 's' : ''} para "${query}"`}
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <ArticleCardSkeleton key={i} />)}
        </div>
      ) : !query ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">🔍</p>
          <p>Escribe algo para buscar</p>
        </div>
      ) : !articles.length ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">😔</p>
          <p>No se encontraron resultados para "{query}"</p>
          <Link to="/" className="inline-flex mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">Ir al inicio</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {articles.map(article => <ArticleCard key={article.id} article={article} />)}
          </div>
          {pages > 1 && (
            <div className="flex items-center justify-center gap-1">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                className="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">← Anterior</button>
              {[...Array(pages)].map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === i + 1 ? 'bg-brand-600 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>{i + 1}</button>
              ))}
              <button onClick={() => setPage(p => p + 1)} disabled={page === pages}
                className="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Siguiente →</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
