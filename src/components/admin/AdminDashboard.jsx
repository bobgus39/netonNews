import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articlesAPI, categoriesAPI } from '../../services/api'
import ArticleCard from '../article/ArticleCard'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ articles: 0, categories: 0 })
  const [recent, setRecent] = useState([])

  useEffect(() => {
    Promise.all([articlesAPI.getLatest(5), categoriesAPI.getAll()])
      .then(([artRes, catRes]) => {
        const arts = artRes.data.articles || artRes.data
        setRecent(arts)
        setStats({ articles: artRes.data.pagination?.total || arts.length, categories: catRes.data.length })
      }).catch(() => {})
  }, [])

  const statCards = [
    { label: 'Total artículos', value: stats.articles, icon: '📰', bg: 'bg-blue-50 dark:bg-blue-900/20', link: '/admin/articulos' },
    { label: 'Categorías', value: stats.categories, icon: '🏷️', bg: 'bg-purple-50 dark:bg-purple-900/20', link: '/admin/categorias' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <Link to="/admin/nuevo" className="inline-flex items-center px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">
          + Nueva noticia
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        {statCards.map(stat => (
          <Link key={stat.label} to={stat.link}
            className={`${stat.bg} rounded-xl p-5 flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer`}>
            <span className="text-3xl">{stat.icon}</span>
            <div>
              <p className="text-3xl font-black text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Artículos recientes</h2>
        <Link to="/admin/articulos" className="text-sm text-brand-600 hover:text-brand-700 font-medium">Ver todos →</Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recent.map(article => <ArticleCard key={article.id} article={article} />)}
      </div>
    </div>
  )
}
