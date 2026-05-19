import { Link } from 'react-router-dom'
import { useCategories } from '../../hooks/useCategories'
import { categoryColor } from '../../utils/helpers'

export default function CategorySection() {
  const { categories, loading } = useCategories()

  if (loading || !categories.length) return null

  return (
    <section>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-6 bg-brand-600 rounded-full" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white font-serif">Explorar por sección</h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {categories.map(cat => (
          <Link
            key={cat.id}
            to={`/categoria/${cat.slug}`}
            className={`rounded-xl p-4 text-center font-semibold text-sm transition-all hover:scale-105 hover:shadow-md ${categoryColor(cat.color)}`}
          >
            {cat.name}
          </Link>
        ))}
      </div>
    </section>
  )
}
