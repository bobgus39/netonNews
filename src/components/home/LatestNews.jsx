import { Link } from 'react-router-dom'
import ArticleCard from '../article/ArticleCard'
import { ArticleCardSkeleton } from '../common/LoadingSpinner'

export default function LatestNews({ articles, loading, title = 'Últimas noticias', showMore = true }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-brand-600 rounded-full" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white font-serif">{title}</h2>
        </div>
        {showMore && (
          <Link to="/buscar" className="text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors">
            Ver más →
          </Link>
        )}
      </div>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <ArticleCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map(article => <ArticleCard key={article.id} article={article} />)}
        </div>
      )}
    </section>
  )
}
