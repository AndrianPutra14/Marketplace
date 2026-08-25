// ========================
// API UTILITY — Single Source of Truth for Auth
// ========================

const API = "http://localhost:5000/api"

// --- Auth Event System ---
type AuthListener = () => void
const authListeners: Set<AuthListener> = new Set()

export function onAuthChange(listener: AuthListener) {
  authListeners.add(listener)
  return () => authListeners.delete(listener)
}

function notifyAuthChange() {
  authListeners.forEach(fn => fn())
}

// --- Token Management ---
export function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("auth_token")
}

export function setToken(token: string) {
  localStorage.setItem("auth_token", token)
  notifyAuthChange()
}

export function removeToken() {
  localStorage.removeItem("auth_token")
  localStorage.removeItem("auth_user")
  notifyAuthChange()
}

// --- User Management ---
export function getUser(): { id: number; name: string; email: string; role: string; avatar?: string; phone?: string; store_name?: string } | null {
  if (typeof window === "undefined") return null
  const u = localStorage.getItem("auth_user")
  if (u) try { return JSON.parse(u) } catch { return null }
  return null
}

export function setUser(user: unknown) {
  localStorage.setItem("auth_user", JSON.stringify(user))
  notifyAuthChange()
}

// --- Combined Auth Helpers ---
export function saveAuth(token: string, user: unknown) {
  localStorage.setItem("auth_token", token)
  localStorage.setItem("auth_user", JSON.stringify(user))
  notifyAuthChange()
}

export function clearAuth() {
  localStorage.removeItem("auth_token")
  localStorage.removeItem("auth_user")
  // Also clean up any legacy keys
  localStorage.removeItem("marketplace_auth")
  localStorage.removeItem("marketplace_cart")
  notifyAuthChange()
}

export function isAuthenticated(): boolean {
  return !!getToken() && !!getUser()
}

// --- API Fetch ---
export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  }
  if (token) headers["Authorization"] = `Bearer ${token}`

  const res = await fetch(`${API}${endpoint}`, { ...options, headers })
  const data = await res.json()

  if (!res.ok) {
    // If 401 unauthorized, clear auth state
    if (res.status === 401) {
      clearAuth()
    }
    throw new Error(data.message || "Terjadi kesalahan")
  }
  return data
}
