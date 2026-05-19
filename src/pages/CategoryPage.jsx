import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import ArticleCard from '../components/article/ArticleCard'
import { ArticleCardSkeleton } from '../components/common/LoadingSpinner'
import { articlesAPI, categoriesAPI } from '../services/api'

function Pagination({ page, total, perPage, onChange }) {
  const pages = Math.ceil(total / perPage)
  if (pages <= 1) return null
  return (
    <div className="flex items-center justify-center gap-1 mt-10">
      <button onClick={() => onChange(page - 1)} disabled={page === 1}
        className="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
        ← Anterior
      </button>
      {[...Array(pages)].map((_, i) => (
        <button key={i} onClick={() => onChange(i + 1)}
          className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === i + 1 ? 'bg-brand-600 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
          {i + 1}
        </button>
      ))}
      <button onClick={() => onChange(page + 1)} disabled={page === pages}
        className="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
        Siguiente →
      </button>
    </div>
  )
}

export default function CategoryPage() {
  const { slug } = useParams()
  const [category, setCategory] = useState(null)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const perPage = 9

  useEffect(() => {
    categoriesAPI.getBySlug(slug).then(res => setCategory(res.data)).catch(() => {})
  }, [slug])

  useEffect(() => {
    setLoading(true)
    articlesAPI.getByCategory(slug, { page, limit: perPage })
      .then(res => { setArticles(res.data.articles || res.data); setTotal(res.data.pagination?.total || 0) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slug, page])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <nav className="text-sm text-gray-400 mb-4">
          <Link to="/" className="hover:text-brand-600">Inicio</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 dark:text-gray-300">{category?.name || slug}</span>
        </nav>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white font-serif">{category?.name || slug}</h1>
        {category?.description && <p className="text-gray-500 dark:text-gray-400 mt-2">{category.description}</p>}
        {total > 0 && <p className="text-sm text-gray-400 mt-1">{total} artículos</p>}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <ArticleCardSkeleton key={i} />)}
        </div>
      ) : !articles.length ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">📭</p>
          <p className="text-gray-500">No hay artículos en esta sección todavía.</p>
          <Link to="/" className="inline-flex mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">Ir al inicio</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map(article => <ArticleCard key={article.id} article={article} />)}
          </div>
          <Pagination page={page} total={total} perPage={perPage} onChange={setPage} />
        </>
      )}
    </div>
  )
}
