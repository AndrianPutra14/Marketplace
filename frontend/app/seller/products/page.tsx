"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { apiFetch, getToken, getUser } from "../../lib/api"
import { formatPrice } from "../../lib/utils"

export default function SellerProductsPage() {
  const router = useRouter()
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const u = getUser()
    if (!getToken() || !u || u.role !== "seller") { router.push("/auth/login"); return }
    apiFetch("/seller/products").then(r => { setProducts(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [router])

  async function toggleProduct(id: number, is_active: number) {
    try {
      await apiFetch(`/seller/products/${id}`, { method: "PUT", body: JSON.stringify({ is_active: is_active ? 0 : 1 }) })
      setProducts(products.map(p => p.id === id ? { ...p, is_active: is_active ? 0 : 1 } : p))
    } catch {}
  }

  async function deleteProduct(id: number) {
    if (!confirm("Hapus produk ini?")) return
    try { await apiFetch(`/seller/products/${id}`, { method: "DELETE" }); setProducts(products.filter(p => p.id !== id)) } catch {}
  }

  return (
    <section className="section">
      <div className="section-header-row">
        <h1>📦 Produk Saya</h1>
        <Link href="/seller/products/new"><button className="btn btn-primary">+ Tambah Produk</button></Link>
      </div>

      {loading ? <p>Memuat...</p> : products.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {products.map(p => (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: 16, background: "white", borderRadius: "var(--radius-md)", border: "1px solid var(--neutral-100)" }}>
              <div style={{ width: 60, height: 60, background: "var(--primary-50)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", flexShrink: 0 }}>{p.image}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{p.title}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--neutral-500)" }}>{p.category_name} • Stok: {p.stock} • Terjual: {p.sold}</div>
              </div>
              <div style={{ fontWeight: 800, color: "var(--primary-700)", whiteSpace: "nowrap" }}>{formatPrice(p.price)}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => toggleProduct(p.id, p.is_active)} className="btn btn-sm btn-secondary" style={{ fontSize: "0.8rem" }}>
                  {p.is_active ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button onClick={() => deleteProduct(p.id)} className="btn btn-sm" style={{ background: "#FEE2E2", color: "#991B1B", fontSize: "0.8rem" }}>Hapus</button>
              </div>
            </div>
          ))}
        </div>
      ) : <p style={{ textAlign: "center", color: "var(--neutral-500)" }}>Belum ada produk</p>}
    </section>
  )
}
