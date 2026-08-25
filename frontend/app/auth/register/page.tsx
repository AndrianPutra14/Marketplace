"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuthContext } from "../../context/AuthContext"

export default function RegisterPage() {
  const router = useRouter()
  const { register, isAuthenticated } = useAuthContext()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("buyer")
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
      const user = await register(name, email, password, role)
      // Redirect based on role
      if (user.role === "seller") {
        router.push("/seller")
      } else {
        router.push("/")
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registrasi gagal")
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
        <h1 style={{ fontSize: "1.5rem", marginTop: 16 }}>Buat Akun Baru</h1>
        <p style={{ color: "var(--neutral-500)" }}>Bergabung dengan Shenz. sekarang</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {error && (
          <div style={{ background: "#FEF2F2", color: "var(--danger)", padding: "12px 16px", borderRadius: "var(--radius-md)", fontSize: "0.9rem" }}>
            {error}
          </div>
        )}

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Nama Lengkap</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Nama Anda"
            style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none" }} />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="contoh@email.com"
            style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none" }} />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Minimal 6 karakter"
            style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none" }} />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Daftar sebagai</label>
          <div style={{ display: "flex", gap: 12 }}>
            <label style={{ flex: 1, padding: "12px 16px", borderRadius: "var(--radius-md)", border: `2px solid ${role === "buyer" ? "var(--primary-600)" : "var(--neutral-200)"}`, cursor: "pointer", textAlign: "center", background: role === "buyer" ? "var(--primary-50)" : "white", fontWeight: 600, fontSize: "0.9rem" }}>
              <input type="radio" name="role" value="buyer" checked={role === "buyer"} onChange={() => setRole("buyer")} style={{ display: "none" }} />
              🛒 Pembeli
            </label>
            <label style={{ flex: 1, padding: "12px 16px", borderRadius: "var(--radius-md)", border: `2px solid ${role === "seller" ? "var(--primary-600)" : "var(--neutral-200)"}`, cursor: "pointer", textAlign: "center", background: role === "seller" ? "var(--primary-50)" : "white", fontWeight: 600, fontSize: "0.9rem" }}>
              <input type="radio" name="role" value="seller" checked={role === "seller"} onChange={() => setRole("seller")} style={{ display: "none" }} />
              🏪 Penjual
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}
          style={{ width: "100%", padding: "14px", marginTop: 8 }}>
          {loading ? "Memproses..." : "Daftar Sekarang"}
        </button>

        <div style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--neutral-500)" }}>
          Sudah punya akun?{" "}
          <Link href="/auth/login" style={{ color: "var(--primary-600)", fontWeight: 600 }}>Masuk</Link>
        </div>
      </form>
    </div>
  )
}
