import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fetchProfile, loginRequest, registerRequest } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import type { User } from '../types'
import { AuthContext } from './AuthContext'
import { clearToken, getToken, setToken } from './token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  // If a token is stored we must check it before deciding who is logged in
  const [isAuthLoading, setIsAuthLoading] = useState(() => getToken() !== null)

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
  }, [])

  // When the API rejects our token, end the session
  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  // Restore the session on first load
  useEffect(() => {
    if (!getToken()) return

    const controller = new AbortController()

    fetchProfile(controller.signal)
      .then(setUser)
      .catch(() => {
        // A 401 already cleared the token; other errors leave the user logged out
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsAuthLoading(false)
      })

    return () => controller.abort()
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { accessToken } = await loginRequest(email, password)
    setToken(accessToken)
    try {
      setUser(await fetchProfile())
    } catch (err) {
      clearToken()
      throw err
    }
  }, [])

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await registerRequest(name, email, password)
      await login(email, password)
    },
    [login],
  )

  const value = useMemo(
    () => ({ user, isAuthLoading, login, register, logout }),
    [user, isAuthLoading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}