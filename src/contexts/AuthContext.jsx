import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/client'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('admin_token') || null)
  const [user, setUser] = useState(null)
  const [features, setFeatures] = useState(null)   // null=loading, 'all'=admin/dev, [] or [ids]=teacher
  const [loading, setLoading] = useState(true)
  const [isImpersonating, setIsImpersonating] = useState(false)

  async function loadFeatures() {
    try {
      const r = await api.get('/admin/me/features')
      setFeatures(r.data.access)
    } catch {
      setFeatures([])
    }
  }

  useEffect(() => {
    if (token) {
      api.get('/users/profile')
        .then(res => {
          setUser(res.data)
          loadFeatures()
          setLoading(false)
        })
        .catch(() => {
          localStorage.removeItem('admin_token')
          setToken(null)
          setUser(null)
          setFeatures(null)
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [token])

  const login = async (email, password) => {
    const response = await api.post('/users/login', { email, password })
    const { token, user } = response.data
    localStorage.setItem('admin_token', token)
    setToken(token)
    setUser(user)
    // Fetch feature access — separate from token so permissions update instantly
    if (user?.role === 'admin' || user?.role === 'developer') {
      setFeatures('all')
    } else {
      try {
        const r = await api.get('/admin/me/features', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setFeatures(r.data.access)
      } catch {
        setFeatures([])
      }
    }
    return user
  }

  const impersonate = async (userId) => {
    try {
      const res = await api.post(`/admin/impersonate/${userId}`)
      const { token: impersonationToken, user: impersonatedUser } = res.data
      localStorage.setItem('admin_token', impersonationToken)
      setToken(impersonationToken)
      setUser(impersonatedUser)
      setIsImpersonating(true)
      window.location.href = `${import.meta.env.BASE_URL}#/`
    } catch (err) {
      alert('Failed to impersonate user')
    }
  }

  const stopImpersonation = async () => {
    try {
      await api.post('/admin/impersonate/stop')
      window.location.href = '/admin'
    } catch (err) {
      alert('Failed to stop impersonation')
    }
  }

  const logout = () => {
    localStorage.removeItem('admin_token')
    setToken(null)
    setUser(null)
    setFeatures(null)
    setIsImpersonating(false)
  }

  const value = {
    token, user, features, loading,
    login, logout, impersonate, stopImpersonation, isImpersonating,
    refreshFeatures: loadFeatures,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
