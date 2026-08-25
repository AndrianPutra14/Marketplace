"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { apiFetch, getToken, getUser } from "../../lib/api"
import { formatPrice } from "../../lib/utils"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [msg, setMsg] = useState("")

  useEffect(() => {
    if (params.slug) {
      apiFetch(`/products/${params.slug}`)
        .then(r => { setProduct(r.data); setLoading(false) })
        .catch(() => setLoading(false))
    }
  }, [params.slug])

  const isSeller = getUser()?.role === "seller"

  async function addToCart() {
    if (!getToken()) { router.push("/auth/login"); return }
    if (isSeller) { setMsg("❌ Seller tidak bisa membeli produk"); return }
    setAdding(true)
    try {
      await apiFetch("/cart", { method: "POST", body: JSON.stringify({ product_id: product.id }) })
      setMsg("✅ Ditambahkan ke keranjang!")
      setTimeout(() => setMsg(""), 3000)
    } catch (e: any) { setMsg("❌ " + e.message) }
    finally { setAdding(false) }
  }

  if (loading) return <div className="section" style={{ textAlign: "center" }}><p>Memuat...</p></div>
  if (!product) return <div className="section" style={{ textAlign: "center" }}><h2>Produk tidak ditemukan</h2></div>

  const discount = product.compare_price > product.price ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100) : 0

  return (
    <section className="section">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
        {/* Image */}
        <div style={{ background: "var(--primary-50)", borderRadius: "var(--radius-lg)", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400, fontSize: "6rem" }}>
          {product.image}
        </div>

        {/* Info */}
        <div>
          <Link href={`/categories/${product.category_slug}`} style={{ color: "var(--primary-600)", fontSize: "0.85rem", fontWeight: 600 }}>
            {product.category_name}
          </Link>
          <h1 style={{ fontSize: "1.8rem", margin: "8px 0 16px" }}>{product.title}</h1>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <span style={{ color: "var(--accent-500)" }}>⭐ {product.rating}</span>
            <span style={{ color: "var(--neutral-400)" }}>({product.review_count} ulasan)</span>
            <span style={{ color: "var(--neutral-400)" }}>• {product.sold} terjual</span>
          </div>

          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary-700)" }}>{formatPrice(product.price)}</span>
            {discount > 0 && <>
              <span style={{ textDecoration: "line-through", color: "var(--neutral-400)", fontSize: "1.1rem" }}>{formatPrice(product.compare_price)}</span>
              <span style={{ background: "var(--danger)", color: "white", padding: "2px 8px", borderRadius: "var(--radius-full)", fontSize: "0.8rem", fontWeight: 700 }}>-{discount}%</span>
            </>}
          </div>

          <p style={{ color: "var(--neutral-600)", lineHeight: 1.7, margin: "16px 0 24px" }}>{product.description}</p>

          <div style={{ padding: "16px", background: "var(--neutral-100)", borderRadius: "var(--radius-md)", marginBottom: 16 }}>
            <span style={{ fontWeight: 600 }}>Stok:</span> {product.stock > 0 ? <span style={{ color: "var(--success)" }}>{product.stock} tersedia</span> : <span style={{ color: "var(--danger)" }}>Habis</span>}
          </div>

          {product.store_name && (
            <div style={{ padding: "16px", border: "1px solid var(--neutral-200)", borderRadius: "var(--radius-md)", marginBottom: 24, display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: "var(--radius-full)", background: "var(--primary-100)", display: "flex", alignItems: "center", justifyContent: "center" }}>🏪</div>
              <div>
                <div style={{ fontWeight: 600 }}>{product.store_name}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--neutral-500)" }}>{product.seller_name}</div>
              </div>
            </div>
          )}

          {msg && <div style={{ padding: "12px", borderRadius: "var(--radius-md)", background: msg.startsWith("✅") ? "#F0FDF4" : "#FEF2F2", marginBottom: 16, fontSize: "0.9rem" }}>{msg}</div>}

          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={addToCart} className="btn btn-primary btn-lg" disabled={adding || product.stock === 0 || isSeller} style={{ flex: 1 }}>
              {isSeller ? "🏪 Anda login sebagai Seller" : adding ? "Menambahkan..." : "🛒 Tambah ke Keranjang"}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      {product.reviews && product.reviews.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <h2>Ulasan ({product.reviews.length})</h2>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 16 }}>
            {product.reviews.map((r: any) => (
              <div key={r.id} style={{ padding: 20, background: "white", borderRadius: "var(--radius-md)", border: "1px solid var(--neutral-100)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <strong>{r.user_name}</strong>
                  <span style={{ color: "var(--accent-500)" }}>{"⭐".repeat(r.rating)}</span>
                </div>
                <p style={{ color: "var(--neutral-600)", fontSize: "0.9rem" }}>{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related */}
      {product.related && product.related.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <h2>Produk Terkait</h2>
          <div className="product-grid" style={{ marginTop: 16 }}>
            {product.related.map((p: any) => (
              <Link href={`/products/${p.id}`} key={p.id}>
                <div className="product-card">
                  <div className="product-card-placeholder">{p.image}</div>
                  <div className="product-card-body">
                    <div className="product-card-title">{p.title}</div>
                    <div className="product-card-price">{formatPrice(p.price)}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
