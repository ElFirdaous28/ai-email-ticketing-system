import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from '../../features/auth/context/AuthContext'
import {
  authService,
  getAuthErrorMessage,
  isUnauthorized,
} from '../../features/auth/services/authService'
import type { AuthUser, Credentials, Registration } from '../../features/auth/types/auth.types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  async function refreshUser(): Promise<void> {
    setIsLoading(true)
    setAuthError(null)

    try {
      setUser(await authService.getCurrentUser())
    } catch (error) {
      if (isUnauthorized(error)) {
        setUser(null)
      } else {
        setAuthError(getAuthErrorMessage(error))
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    authService.getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error: unknown) => {
        if (!active) return
        if (isUnauthorized(error)) {
          setUser(null)
        } else {
          setAuthError(getAuthErrorMessage(error))
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function login(credentials: Credentials): Promise<void> {
    setUser(await authService.login(credentials))
    setAuthError(null)
  }

  async function register(details: Registration): Promise<void> {
    setUser(await authService.register(details))
    setAuthError(null)
  }

  async function logout(): Promise<void> {
    await authService.logout()
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, isLoading, authError, login, register, logout, refreshUser }),
    [user, isLoading, authError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
