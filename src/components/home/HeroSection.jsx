import ArticleCard from '../article/ArticleCard'
import { ArticleCardSkeleton } from '../common/LoadingSpinner'

export default function HeroSection({ articles, loading }) {
  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2"><ArticleCardSkeleton /></div>
          <div className="space-y-4">
            <ArticleCardSkeleton />
            <ArticleCardSkeleton />
          </div>
        </div>
      </section>
    )
  }

  if (!articles.length) return null

  const [main, ...rest] = articles

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ minHeight: '380px' }}>
        {/* Noticia principal grande */}
        <div className="lg:col-span-2">
          <ArticleCard article={main} variant="featured" />
        </div>

        {/* Secundarias */}
        <div className="flex flex-col gap-4">
          {rest.slice(0, 3).map(article => (
            <ArticleCard key={article.id} article={article} variant="horizontal" />
          ))}
        </div>
      </div>
    </section>
  )
}
