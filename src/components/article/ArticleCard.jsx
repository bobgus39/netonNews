import { Link } from 'react-router-dom'
import CategoryBadge from '../common/CategoryBadge'
import { timeAgo, getImageUrl } from '../../utils/helpers'

export default function ArticleCard({ article, variant = 'default' }) {
  if (!article) return null
  const imgUrl = getImageUrl(article.image_url)

  if (variant === 'horizontal') {
    return (
      <Link to={`/noticia/${article.slug}`} className="group flex gap-4 items-start">
        <div className="shrink-0 w-28 h-20 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
          {imgUrl
            ? <img src={imgUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            : <div className="w-full h-full bg-gradient-to-br from-brand-100 to-brand-200 dark:from-brand-900 dark:to-brand-800 flex items-center justify-center"><span className="text-2xl opacity-40">📰</span></div>
          }
        </div>
        <div className="flex-1 min-w-0">
          {article.category && <CategoryBadge category={article.category} size="sm" insideLink />}
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mt-1 line-clamp-2 group-hover:text-brand-600 transition-colors leading-tight">
            {article.title}
          </h3>
          <p className="text-xs text-gray-400 mt-1">{timeAgo(article.published_at)}</p>
        </div>
      </Link>
    )
  }

  if (variant === 'featured') {
    return (
      <Link to={`/noticia/${article.slug}`} className="group relative block h-full">
        <div className="relative h-full min-h-72 rounded-2xl overflow-hidden">
          {imgUrl
            ? <img src={imgUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            : <div className="w-full h-full bg-gradient-to-br from-brand-800 to-brand-950" />
          }
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5">
            {article.category && <CategoryBadge category={article.category} asLink={false} />}
            <h2 className="text-white font-bold text-xl mt-2 leading-tight line-clamp-2 group-hover:text-brand-300 transition-colors">{article.title}</h2>
            {article.summary && <p className="text-gray-300 text-sm mt-1 line-clamp-2">{article.summary}</p>}
            <p className="text-gray-400 text-xs mt-2">{timeAgo(article.published_at)}</p>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link to={`/noticia/${article.slug}`} className="group block h-full">
      <div className="h-full border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 bg-white dark:bg-gray-900 overflow-hidden">
        <div className="aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">
          {imgUrl
            ? <img src={imgUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            : <div className="w-full h-full bg-gradient-to-br from-brand-50 to-brand-100 dark:from-brand-950 dark:to-brand-900 flex items-center justify-center"><span className="text-4xl opacity-40">📰</span></div>
          }
        </div>
        <div className="p-4">
          {article.category && <CategoryBadge category={article.category} size="sm" insideLink />}
          <h3 className="font-bold text-gray-900 dark:text-white mt-2 mb-2 line-clamp-2 group-hover:text-brand-600 transition-colors leading-tight">{article.title}</h3>
          {article.summary && <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 leading-relaxed">{article.summary}</p>}
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>{article.author || 'Redacción'}</span>
            <span>{timeAgo(article.published_at)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
