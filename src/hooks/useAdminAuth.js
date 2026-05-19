const SESSION_KEY = 'nn_admin_auth'

export function useAdminAuth() {
  const isAuth = sessionStorage.getItem(SESSION_KEY) === '1'

  const login = (password) => {
    const correct = import.meta.env.VITE_ADMIN_PASSWORD
    if (password === correct) {
      sessionStorage.setItem(SESSION_KEY, '1')
      return true
    }
    return false
  }

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY)
  }

  return { isAuth, login, logout }
}
