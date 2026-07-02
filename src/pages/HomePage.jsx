import { useState, useEffect } from 'react'
import { Separator } from '@heroui/react'
import HeroSection from '../components/home/HeroSection'
import LatestNews from '../components/home/LatestNews'
import CategorySection from '../components/home/CategorySection'
import MostRead from '../components/home/MostRead'
import ArticleCard from '../components/article/ArticleCard'
import { articlesAPI } from '../services/api'
import { useCategories } from '../hooks/useCategories'

export default function HomePage() {
  const [featured, setFeatured] = useState([])
  const [latest, setLatest] = useState([])
  const [mostRead, setMostRead] = useState([])
  const [loading, setLoading] = useState(true)
  const { categories } = useCategories()

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [featuredRes, latestRes, mostReadRes] = await Promise.all([
          articlesAPI.getFeatured(),
          articlesAPI.getLatest(9),
          articlesAPI.getMostRead(),
        ])
        setFeatured(featuredRes.data)
        setLatest(latestRes.data.articles || latestRes.data)
        setMostRead(mostReadRes.data)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div>
      {/* Hero con noticias destacadas */}
      <HeroSection articles={featured} loading={loading} />

      <div className="max-w-7xl mx-auto px-4 pb-12">
        {/* Explorar categorías */}
        <CategorySection />

        <Separator className="my-10" />

        {/* Contenido principal + sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Artículos recientes */}
          <div className="lg:col-span-2">
            <LatestNews articles={latest} loading={loading} />
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            <MostRead articles={mostRead} />

            {/* Mini banner newsletter */}
            <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-6 text-white">
              <h3 className="font-bold text-lg mb-2">Boletín diario</h3>
              <p className="text-brand-100 text-sm mb-4">
                Recibe las noticias más importantes cada mañana en tu correo.
              </p>
              <form className="flex flex-col gap-2" onSubmit={e => e.preventDefault()}>
                <input
                  type="email"
                  placeholder="tu@correo.com"
                  className="rounded-lg px-3 py-2 text-sm text-gray-900 bg-white border-0 outline-none"
                />
                <button
                  type="submit"
                  className="bg-white text-brand-700 font-semibold rounded-lg py-2 text-sm hover:bg-brand-50 transition-colors"
                >
                  Suscribirme
                </button>
              </form>
            </div>
          </aside>
        </div>

        {/* Secciones por categoría */}
        {categories.slice(0, 3).map(cat => (
          <CategoryNewsSection key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  )
}

function CategoryNewsSection({ category }) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    articlesAPI.getByCategory(category.slug, { limit: 3 })
      .then(res => setArticles(res.data.articles || res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [category.slug])

  if (!loading && !articles.length) return null

  return (
    <>
      <Separator className="my-10" />
      <LatestNews
        articles={articles}
        loading={loading}
        title={category.name}
        showMore={true}
      />
    </>
  )
}
