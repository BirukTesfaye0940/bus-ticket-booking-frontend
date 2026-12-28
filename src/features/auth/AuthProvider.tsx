import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { authApi } from '@/features/auth/auth-api'
import { AuthContext, type AuthContextValue } from '@/features/auth/auth-context'
import { setUnauthorizedHandler } from '@/lib/api'
import { getStoredToken, setStoredToken } from '@/lib/storage'
import type { LoginPayload, RegisterPayload, User } from '@/types/api'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()))

  const clearSession = useCallback(() => {
    setStoredToken(null)
    setToken(null)
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const activeToken = getStoredToken()
    if (!activeToken) {
      setUser(null)
      return null
    }
    const resp = await authApi.getMe()
    setUser(resp.user)
    return resp.user
  }, [])

  useEffect(() => {
    let active = true
    const stored = getStoredToken()
    if (!stored) {
      return
    }

    authApi
      .getMe()
      .then((resp) => {
        if (!active) return
        setUser(resp.user)
        setToken(stored)
      })
      .catch(() => {
        if (!active) return
        setStoredToken(null)
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    const resp = await authApi.login(payload)
    setStoredToken(resp.access_token)
    setToken(resp.access_token)
    setUser(resp.user)
    return resp.user
  }, [])

  const register = useCallback(
    async (payload: RegisterPayload): Promise<{ user: User; autoLoggedIn: boolean }> => {
      const created = await authApi.register(payload)
      try {
        const loggedInUser = await login({
          email: payload.email,
          password: payload.password,
        })
        return { user: loggedInUser, autoLoggedIn: true }
      } catch {
        return { user: created.user, autoLoggedIn: false }
      }
    },
    [login],
  )

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isLoading,
      login,
      register,
      logout,
      refreshUser,
      setUser,
    }),
    [user, token, isLoading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
