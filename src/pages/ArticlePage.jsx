import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Separator, Chip } from '@heroui/react'
import { useArticle } from '../hooks/useArticles'
import CategoryBadge from '../components/common/CategoryBadge'
import ArticleCard from '../components/article/ArticleCard'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { formatDate, getImageUrl } from '../utils/helpers'
import { articlesAPI } from '../services/api'
import ArticlePlaceholder from '../components/article/ArticlePlaceholder'

const ShareBtn = ({ href, className, icon, label }) => (
  <a href={href} target="_blank" rel="noopener noreferrer"
    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors text-white ${className}`}>
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">{icon}</svg>
    {label}
  </a>
)

export default function ArticlePage() {
  const { slug } = useParams()
  const { article, loading, error } = useArticle(slug)
  const [related, setRelated] = useState([])

  useEffect(() => {
    if (article?.category?.slug) {
      articlesAPI.getByCategory(article.category.slug, { limit: 4 })
        .then(res => {
          const items = (res.data.articles || res.data).filter(a => a.id !== article.id)
          setRelated(items.slice(0, 3))
        })
        .catch(() => {})
    }
  }, [article])

  if (loading) return <LoadingSpinner label="Cargando noticia..." />
  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-6xl mb-4">😕</p>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Noticia no encontrada</h1>
        <p className="text-gray-500 mb-6">{error}</p>
        <Link to="/" className="inline-flex px-5 py-2.5 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors">
          Volver al inicio
        </Link>
      </div>
    )
  }

  const pageUrl = window.location.href
  const imgUrl = getImageUrl(article.image_url)

  return (
    <article className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
            <Link to="/" className="hover:text-brand-600 transition-colors">Inicio</Link>
            {article.category && (
              <><span>/</span>
              <Link to={`/categoria/${article.category.slug}`} className="hover:text-brand-600 transition-colors">{article.category.name}</Link></>
            )}
            <span>/</span>
            <span className="text-gray-600 dark:text-gray-300 truncate max-w-xs">{article.title}</span>
          </nav>

          {article.category && <CategoryBadge category={article.category} size="md" />}

          <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mt-3 mb-3 leading-tight font-serif">
            {article.title}
          </h1>
          {article.subtitle && (
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-4 leading-relaxed font-light">{article.subtitle}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 border-y border-gray-100 dark:border-gray-800 py-3 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center">
                <span className="text-brand-600 text-xs font-bold">{(article.author || 'R')[0].toUpperCase()}</span>
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-300">{article.author || 'Redacción'}</span>
            </div>
            <span>·</span>
            <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
            {article.reading_time && <><span>·</span><span>{article.reading_time} min de lectura</span></>}
          </div>

          <figure className="mb-8">
            {imgUrl
              ? <img src={imgUrl} alt={article.image_caption || article.title} className="w-full rounded-xl object-cover max-h-96" />
              : <div className="w-full rounded-xl overflow-hidden" style={{ height: '20rem' }}>
                  <ArticlePlaceholder category={article.category} size="lg" />
                </div>
            }
            {article.image_caption && <figcaption className="text-sm text-gray-400 mt-2 text-center italic">{article.image_caption}</figcaption>}
          </figure>

          <div className="article-content" dangerouslySetInnerHTML={{ __html: article.content }} />

          {article.tags?.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {article.tags.map(tag => <Chip key={tag} size="sm" variant="secondary">{tag}</Chip>)}
            </div>
          )}

          <Separator className="my-8" />

          {/* Compartir */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Compartir:</span>
            <ShareBtn href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(article.title)}`}
              className="bg-black hover:bg-gray-800" label="Twitter/X"
              icon={<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>}
            />
            <ShareBtn href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`}
              className="bg-blue-600 hover:bg-blue-700" label="Facebook"
              icon={<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>}
            />
            <ShareBtn href={`https://wa.me/?text=${encodeURIComponent(article.title + ' ' + pageUrl)}`}
              className="bg-green-500 hover:bg-green-600" label="WhatsApp"
              icon={<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>}
            />
            <Link to={`/noticia/${article.slug}/card`} target="_blank"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              </svg>
              Card Instagram
            </Link>
          </div>
        </div>

        <aside className="space-y-8">
          {related.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-6 bg-brand-600 rounded-full" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white font-serif">Relacionadas</h3>
              </div>
              <div className="space-y-4">
                {related.map(a => <ArticleCard key={a.id} article={a} variant="horizontal" />)}
              </div>
            </div>
          )}
        </aside>
      </div>
    </article>
  )
}
