import { useState } from 'react'
import { Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom'
import AdminDashboard from '../components/admin/AdminDashboard'
import AdminArticleList from '../components/admin/AdminArticleList'
import AdminArticleForm from '../components/admin/AdminArticleForm'
import AdminCategories from '../components/admin/AdminCategories'
import { useAdminAuth } from '../hooks/useAdminAuth'

const NAV = [
  { path: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { path: '/admin/articulos', label: 'Artículos', icon: '📰' },
  { path: '/admin/nuevo', label: 'Nueva noticia', icon: '✏️' },
  { path: '/admin/categorias', label: 'Categorías', icon: '🏷️' },
]

export default function AdminPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { logout } = useAdminAuth()

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  const isActive = (path, end) => end ? location.pathname === path : location.pathname.startsWith(path)

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-60 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transform transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-600 rounded flex items-center justify-center">
              <span className="text-white font-black text-xs">N</span>
            </div>
            <span className="font-black text-gray-900 dark:text-white">
              Neton<span className="text-brand-600">News</span>
            </span>
          </Link>
          <p className="text-xs text-gray-400 mt-1">Panel de administración</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(item => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive(item.path, item.end)
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-100 dark:border-gray-800 space-y-1">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            ← Ver web
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header admin */}
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center gap-3 lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-bold text-gray-900 dark:text-white">Admin</span>
        </header>

        <div className="flex-1 overflow-auto p-6">
          <Routes>
            <Route index element={<AdminDashboard />} />
            <Route path="articulos" element={<AdminArticleList />} />
            <Route path="nuevo" element={<AdminArticleForm />} />
            <Route path="editar/:id" element={<AdminArticleForm />} />
            <Route path="categorias" element={<AdminCategories />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}
