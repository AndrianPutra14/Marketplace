"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { apiFetch, getToken, setUser } from "../../lib/api"

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUserData] = useState<any>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [msg, setMsg] = useState("")

  useEffect(() => {
    if (!getToken()) { router.push("/auth/login"); return }
    apiFetch("/users/profile").then(r => {
      setUserData(r.data); setName(r.data.name); setPhone(r.data.phone || "")
    }).catch(() => router.push("/auth/login"))
  }, [router])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    try {
      const r = await apiFetch("/users/profile", { method: "PUT", body: JSON.stringify({ name, phone }) })
      setUser(r.data)
      setMsg("✅ Profil diperbarui!")
      setTimeout(() => setMsg(""), 3000)
    } catch (e: any) { setMsg("❌ " + e.message) }
  }

  if (!user) return <section className="section"><p>Memuat...</p></section>

  return (
    <section className="section" style={{ maxWidth: 500, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 32 }}>👤 Profil Saya</h1>

      {msg && <div style={{ padding: "12px", borderRadius: "var(--radius-md)", background: msg.startsWith("✅") ? "#F0FDF4" : "#FEF2F2", marginBottom: 16 }}>{msg}</div>}

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Email</label>
          <input value={user.email} disabled style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", background: "var(--neutral-100)", fontSize: "0.95rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Nama</label>
          <input value={name} onChange={e => setName(e.target.value)} required style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Telepon</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+62..." style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Role</label>
          <input value={user.role} disabled style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", background: "var(--neutral-100)", fontSize: "0.95rem" }} />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: 14, marginTop: 8 }}>Simpan Perubahan</button>
      </form>
    </section>
  )
}
