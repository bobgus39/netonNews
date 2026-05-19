import { Link } from 'react-router-dom'
import CategoryBadge from '../common/CategoryBadge'
import { timeAgo } from '../../utils/helpers'

export default function MostRead({ articles }) {
  if (!articles?.length) return null

  return (
    <aside>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-1 h-6 bg-brand-600 rounded-full" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white font-serif">Lo más leído</h3>
      </div>
      <ol className="space-y-4">
        {articles.slice(0, 5).map((article, index) => (
          <li key={article.id} className="flex gap-3 items-start group">
            <span className="text-3xl font-black text-gray-100 dark:text-gray-800 leading-none select-none w-8 shrink-0">
              {index + 1}
            </span>
            <div className="flex-1 min-w-0">
              {article.category && <CategoryBadge category={article.category} size="sm" />}
              <Link
                to={`/noticia/${article.slug}`}
                className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mt-1 line-clamp-2 group-hover:text-brand-600 transition-colors leading-tight"
              >
                {article.title}
              </Link>
              <p className="text-xs text-gray-400 mt-1">{timeAgo(article.published_at)}</p>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  )
}
