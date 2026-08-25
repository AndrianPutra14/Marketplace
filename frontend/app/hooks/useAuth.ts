// ========================
// AUTH HOOK — Connected to Backend API
// ========================

"use client"

import { useState, useCallback, useEffect } from "react"
import { apiFetch, getToken, getUser, saveAuth, clearAuth, onAuthChange } from "../lib/api"

export type AuthUser = {
  id: number
  name: string
  email: string
  role: "buyer" | "seller" | "admin"
  avatar?: string
  phone?: string
  store_name?: string
}

export type AuthState = {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

function getInitialAuth(): AuthState {
  if (typeof window === "undefined") {
    return { user: null, token: null, isLoading: false, isAuthenticated: false }
  }
  const token = getToken()
  const user = getUser() as AuthUser | null
  return {
    user,
    token,
    isLoading: false,
    isAuthenticated: !!token && !!user,
  }
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>(getInitialAuth)

  // Listen for auth changes from other components (e.g. navbar logout)
  useEffect(() => {
    const unsubscribe = onAuthChange(() => {
      const token = getToken()
      const user = getUser() as AuthUser | null
      setAuth({
        user,
        token,
        isLoading: false,
        isAuthenticated: !!token && !!user,
      })
    })
    return unsubscribe
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setAuth(prev => ({ ...prev, isLoading: true }))
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })
      saveAuth(res.data.token, res.data.user)
      setAuth({
        user: res.data.user,
        token: res.data.token,
        isLoading: false,
        isAuthenticated: true,
      })
      return res.data.user
    } catch (err) {
      setAuth({ user: null, token: null, isLoading: false, isAuthenticated: false })
      throw err
    }
  }, [])

  const register = useCallback(async (name: string, email: string, password: string, role: string = "buyer") => {
    setAuth(prev => ({ ...prev, isLoading: true }))
    try {
      const res = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password, role }),
      })
      saveAuth(res.data.token, res.data.user)
      setAuth({
        user: res.data.user,
        token: res.data.token,
        isLoading: false,
        isAuthenticated: true,
      })
      return res.data.user
    } catch (err) {
      setAuth(prev => ({ ...prev, isLoading: false }))
      throw err
    }
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setAuth({ user: null, token: null, isLoading: false, isAuthenticated: false })
  }, [])

  return {
    ...auth,
    login,
    register,
    logout,
  }
}
