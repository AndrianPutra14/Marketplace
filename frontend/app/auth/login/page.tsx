"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuthContext } from "../../context/AuthContext"

export default function LoginPage() {
  const router = useRouter()
  const { login, isAuthenticated } = useAuthContext()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  // If already logged in, redirect
  if (isAuthenticated) {
    router.push("/")
    return null
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const user = await login(email, password)
      // Redirect based on role
      if (user.role === "seller") {
        router.push("/seller")
      } else {
        router.push("/")
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login gagal")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: "40px 20px" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <Link href="/" style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary-800)" }}>
          Shenz<span style={{ color: "var(--accent-500)" }}>.</span>
        </Link>
        <h1 style={{ fontSize: "1.5rem", marginTop: 16 }}>Masuk ke Akun</h1>
        <p style={{ color: "var(--neutral-500)" }}>Selamat datang kembali!</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {error && (
          <div style={{ background: "#FEF2F2", color: "var(--danger)", padding: "12px 16px", borderRadius: "var(--radius-md)", fontSize: "0.9rem" }}>
            {error}
          </div>
        )}

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Email</label>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)} required
            placeholder="contoh@email.com"
            style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none", transition: "border-color 0.2s" }}
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Password</label>
          <input
            type="password" value={password} onChange={e => setPassword(e.target.value)} required
            placeholder="Masukkan password"
            style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none" }}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}
          style={{ width: "100%", padding: "14px", marginTop: 8 }}>
          {loading ? "Memproses..." : "Masuk"}
        </button>

        <div style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--neutral-500)" }}>
          Belum punya akun?{" "}
          <Link href="/auth/register" style={{ color: "var(--primary-600)", fontWeight: 600 }}>Daftar</Link>
        </div>

        <div style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--neutral-400)", marginTop: 8, padding: "16px", background: "var(--neutral-100)", borderRadius: "var(--radius-md)" }}>
          <strong>Demo:</strong> buyer@demo.com / password123 <br/>
          <strong>Seller:</strong> seller@demo.com / password123
        </div>
      </form>
    </div>
  )
}
