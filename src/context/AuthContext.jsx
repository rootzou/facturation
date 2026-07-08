import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [company, setCompany] = useState(null)
  const [subscription, setSubscription] = useState(null)
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      loadUser()
    } else {
      setLoading(false)
    }
  }, [])

  const loadUser = async () => {
    try {
      const res = await api.get('/auth/me')
      setUser(res.data.user)
      setCompany(res.data.company)
      setSubscription(res.data.subscription)
      setModules(res.data.modules || [])
    } catch {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_user')
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('auth_token', res.data.token)
    localStorage.setItem('auth_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    setCompany(res.data.company)
    setSubscription(res.data.subscription)
    setModules(res.data.subscription?.plan_modules ? JSON.parse(res.data.subscription.plan_modules) : [])
    return res
  }

  const register = async (data) => {
    const res = await api.post('/auth/register', data)
    localStorage.setItem('auth_token', res.data.token)
    setUser(res.data.user)
    setCompany(res.data.company)
    setSubscription(res.data.subscription)
    setModules(res.data.subscription?.plan_modules ? JSON.parse(res.data.subscription.plan_modules) : [])
    return res
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    setUser(null)
    setCompany(null)
    setSubscription(null)
    setModules([])
    api.post('/auth/logout').catch(() => {})
  }

  const hasModule = (moduleCode) => modules.includes(moduleCode)

  return (
    <AuthContext.Provider value={{
      user, company, subscription, modules,
      loading, login, register, logout, hasModule, loadUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
