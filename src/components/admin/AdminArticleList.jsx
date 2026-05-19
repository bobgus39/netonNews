import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articlesAPI } from '../../services/api'
import { formatDate, getImageUrl } from '../../utils/helpers'

export default function AdminArticleList() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const perPage = 10

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const params = { page, limit: perPage }
      const res = search ? await articlesAPI.search(search, params) : await articlesAPI.getAll(params)
      setArticles(res.data.articles || res.data)
      setTotal(res.data.pagination?.total || 0)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchArticles() }, [page])
  useEffect(() => { setPage(1); fetchArticles() }, [search])

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este artículo?')) return
    await articlesAPI.delete(id)
    fetchArticles()
  }

  const pages = Math.ceil(total / perPage)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Artículos</h1>
        <Link to="/admin/nuevo" className="inline-flex items-center px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">
          + Nueva noticia
        </Link>
      </div>

      <input
        placeholder="Buscar artículos..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="mb-4 w-full max-w-sm px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-400"
      />

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Título</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Categoría</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Fecha</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="text-center py-10 text-gray-400">Cargando...</td></tr>
              ) : !articles.length ? (
                <tr><td colSpan={4} className="text-center py-10 text-gray-400">No hay artículos</td></tr>
              ) : articles.map(article => (
                <tr key={article.id} className="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {article.image_url && (
                        <img src={getImageUrl(article.image_url)} alt="" className="w-12 h-9 object-cover rounded-md shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate max-w-xs">{article.title}</p>
                        {article.is_featured && (
                          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">Destacada</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {article.category
                      ? <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">{article.category.name}</span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(article.published_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Link to={`/noticia/${article.slug}`} target="_blank"
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 transition-colors" title="Ver">👁️</Link>
                      <Link to={`/admin/editar/${article.id}`}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 transition-colors" title="Editar">✏️</Link>
                      <Link to={`/noticia/${article.slug}/card`} target="_blank"
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 transition-colors" title="Card Instagram">📸</Link>
                      <button onClick={() => handleDelete(article.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-500 hover:text-red-600 transition-colors" title="Eliminar">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-1 mt-4">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
            className="px-3 py-1.5 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">← Anterior</button>
          {[...Array(pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === i + 1 ? 'bg-brand-600 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>{i + 1}</button>
          ))}
          <button onClick={() => setPage(p => p + 1)} disabled={page === pages}
            className="px-3 py-1.5 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Siguiente →</button>
        </div>
      )}
    </div>
  )
}
