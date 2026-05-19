import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import ArticlePage from './pages/ArticlePage'
import CategoryPage from './pages/CategoryPage'
import SearchPage from './pages/SearchPage'
import AdminPage from './pages/AdminPage'
import AdminLoginPage from './pages/AdminLoginPage'
import SocialCardPage from './pages/SocialCardPage'
import NotFoundPage from './pages/NotFoundPage'
import { useAdminAuth } from './hooks/useAdminAuth'

function RequireAuth({ children }) {
  const { isAuth } = useAdminAuth()
  return isAuth ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="noticia/:slug" element={<ArticlePage />} />
        <Route path="categoria/:slug" element={<CategoryPage />} />
        <Route path="buscar" element={<SearchPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/noticia/:slug/card" element={<SocialCardPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/*" element={<RequireAuth><AdminPage /></RequireAuth>} />
    </Routes>
  )
}
