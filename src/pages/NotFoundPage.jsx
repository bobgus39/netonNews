import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <p className="text-8xl font-black text-brand-100 dark:text-brand-950 select-none">404</p>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white -mt-4 mb-3">Página no encontrada</h1>
      <p className="text-gray-500 mb-8">La página que buscas no existe o ha sido movida.</p>
      <Link to="/" className="inline-flex items-center px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors">
        Volver al inicio
      </Link>
    </div>
  )
}
