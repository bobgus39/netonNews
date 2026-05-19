import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../hooks/useAdminAuth'

export default function AdminLoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAdminAuth()
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError(false)
    setLoading(true)
    setTimeout(() => {
      const ok = login(password)
      if (ok) {
        navigate('/admin', { replace: true })
      } else {
        setError(true)
        setPassword('')
      }
      setLoading(false)
    }, 400)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-brand-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-black text-lg">N</span>
          </div>
          <span className="font-black text-2xl text-gray-900 dark:text-white tracking-tight">
            Neton<span className="text-brand-600">News</span>
          </span>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
          <h1 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Acceso al panel</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Introduce la contraseña de administrador</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(false) }}
                placeholder="••••••••"
                autoFocus
                className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none border transition-all
                  ${error
                    ? 'border-red-400 bg-red-50 dark:bg-red-900/10 focus:ring-2 focus:ring-red-300'
                    : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-400'
                  }`}
              />
              {error && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                  Contraseña incorrecta
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full py-2.5 bg-brand-600 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Verificando...' : 'Entrar'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          <a href="/" className="hover:text-gray-600 transition-colors">← Volver a la web</a>
        </p>
      </div>
    </div>
  )
}
