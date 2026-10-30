import { adminText, useAdminText } from "../i18n/adminText";
import {cookieMode,sessionReady,endBrowserSession} from '../browserSession';
import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/client'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  useAdminText();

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

  useEffect(()=>{
    if(!cookieMode)return;
    let active=true;
    sessionReady.then(data=>{if(active){setToken(data?.token||null);if(data?.user)setUser(data.user);setLoading(false);}});
    return()=>{active=false};
  },[]);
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
    if(response.status===202 && response.data?.requires2FA)return response.data;
    return completeLogin(response.data);
  }
  const completeLogin = async (data) => {
    const { token, user } = data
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
      alert(adminText('Failed to impersonate user'))
    }
  }

  const stopImpersonation = async () => {
    try {
      await api.post('/admin/impersonate/stop')
      window.location.href = '/admin'
    } catch (err) {
      alert(adminText('Failed to stop impersonation'))
    }
  }

  const logout = () => {
    if(cookieMode)void endBrowserSession();
    localStorage.removeItem('admin_token')
    setToken(null)
    setUser(null)
    setFeatures(null)
    setIsImpersonating(false)
  }

  const value = {
    token, user, features, loading,
    login, completeLogin, logout, impersonate, stopImpersonation, isImpersonating,
    refreshFeatures: loadFeatures,
    updateUser: next => { setUser(previous => ({ ...previous, ...next })); localStorage.setItem('admin_user', JSON.stringify({ ...user, ...next })); },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
