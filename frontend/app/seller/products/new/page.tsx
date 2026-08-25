"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { apiFetch, getToken, getUser } from "../../../lib/api"

export default function AddProductPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<any[]>([])
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [comparePrice, setComparePrice] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [stock, setStock] = useState("")
  const [image, setImage] = useState("📦")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const u = getUser()
    if (!getToken() || !u || u.role !== "seller") { router.push("/auth/login"); return }
    apiFetch("/categories").then(r => setCategories(r.data)).catch(() => {})
  }, [router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(""); setLoading(true)
    try {
      await apiFetch("/seller/products", {
        method: "POST",
        body: JSON.stringify({
          title, description, price: Number(price), compare_price: Number(comparePrice) || 0,
          category_id: Number(categoryId) || null, stock: Number(stock) || 0, image
        }),
      })
      router.push("/seller/products")
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  const inputStyle = { width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none" }

  return (
    <section className="section" style={{ maxWidth: 600, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 32 }}>+ Tambah Produk Baru</h1>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {error && <div style={{ background: "#FEF2F2", color: "var(--danger)", padding: "12px 16px", borderRadius: "var(--radius-md)" }}>{error}</div>}

        <div><label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Nama Produk *</label>
          <input value={title} onChange={e => setTitle(e.target.value)} required placeholder="Nama produk" style={inputStyle} /></div>

        <div><label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Deskripsi</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Deskripsi produk" rows={4} style={{ ...inputStyle, resize: "vertical" }} /></div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div><label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Harga *</label>
            <input type="number" value={price} onChange={e => setPrice(e.target.value)} required placeholder="0" style={inputStyle} /></div>
          <div><label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Harga Coret</label>
            <input type="number" value={comparePrice} onChange={e => setComparePrice(e.target.value)} placeholder="0" style={inputStyle} /></div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div><label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Kategori</label>
            <select value={categoryId} onChange={e => setCategoryId(e.target.value)} style={inputStyle}>
              <option value="">Pilih kategori</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          <div><label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Stok</label>
            <input type="number" value={stock} onChange={e => setStock(e.target.value)} placeholder="0" style={inputStyle} /></div>
        </div>

        <div><label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: "0.9rem" }}>Emoji Icon</label>
          <input value={image} onChange={e => setImage(e.target.value)} style={inputStyle} /></div>

        <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%", padding: 14, marginTop: 8 }}>
          {loading ? "Menyimpan..." : "Simpan Produk"}
        </button>
      </form>
    </section>
  )
}
