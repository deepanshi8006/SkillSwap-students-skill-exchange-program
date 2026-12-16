import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import * as authService from '../services/authService'
import { getCurrentUser } from '../services/studentService'
import { TOKEN_KEY } from '../services/api'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // If a token is already saved, we must check it before deciding the user is logged out
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return
    getCurrentUser()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (credentials) => {
    const { token, user: loggedInUser } = await authService.login(credentials)
    localStorage.setItem(TOKEN_KEY, token)
    setUser(loggedInUser)
  }, [])

  const register = useCallback(async (details) => {
    const { token, user: newUser } = await authService.register(details)
    localStorage.setItem(TOKEN_KEY, token)
    setUser(newUser)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  // Call after the profile or skills change so the navbar and forms show fresh data
  const refreshUser = useCallback(async () => {
    setUser(await getCurrentUser())
  }, [])

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: Boolean(user), login, register, logout, refreshUser }),
    [user, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
