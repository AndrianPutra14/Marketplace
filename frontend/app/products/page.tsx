"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { apiFetch } from "../lib/api"
import { formatPrice } from "../lib/utils"

type Product = { id: number; title: string; price: number; compare_price: number; image: string; rating: number; sold: number }
type Meta = { currentPage: number; totalPages: number; totalItems: number }

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [meta, setMeta] = useState<Meta | null>(null)
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState("newest")
  const [page, setPage] = useState(1)

  useEffect(() => {
    setLoading(true)
    apiFetch(`/products?sort=${sort}&page=${page}&limit=12`)
      .then(r => { setProducts(r.data); setMeta(r.meta); setLoading(false) })
      .catch(() => setLoading(false))
  }, [sort, page])

  return (
    <div>
      <div className="products-page-header">
        <h1>Semua Produk</h1>
        <p>{meta ? `${meta.totalItems} produk tersedia` : "Memuat..."}</p>
      </div>

      <section className="section">
        <div className="section-header-row">
          <div />
          <select value={sort} onChange={e => { setSort(e.target.value); setPage(1) }}
            style={{ padding: "8px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.9rem", background: "white" }}>
            <option value="newest">Terbaru</option>
            <option value="price_asc">Harga Terendah</option>
            <option value="price_desc">Harga Tertinggi</option>
            <option value="best_selling">Terlaris</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </div>

        {loading ? (
          <div className="product-grid">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="product-card">
                <div className="product-card-placeholder" style={{ opacity: 0.5 }}>📦</div>
                <div className="product-card-body">
                  <div style={{ height: 14, background: "var(--neutral-200)", borderRadius: 4, marginBottom: 8 }} />
                  <div style={{ height: 14, background: "var(--neutral-200)", borderRadius: 4, width: "60%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="product-grid">
            {products.map(p => (
              <Link href={`/products/${p.id}`} key={p.id}>
                <div className="product-card">
                  <div className="product-card-placeholder">{p.image}</div>
                  {p.compare_price > p.price && <div className="product-card-badge">-{Math.round(((p.compare_price - p.price) / p.compare_price) * 100)}%</div>}
                  <div className="product-card-body">
                    <div className="product-card-title">{p.title}</div>
                    <div className="product-card-price">{formatPrice(p.price)}</div>
                    {p.compare_price > p.price && <div style={{ fontSize: "0.8rem", color: "var(--neutral-400)", textDecoration: "line-through" }}>{formatPrice(p.compare_price)}</div>}
                    <div className="product-card-meta">
                      <span className="product-card-rating">⭐ {p.rating}</span>
                      <span>• {p.sold} terjual</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {meta && meta.totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 32 }}>
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)} className={`btn btn-sm ${p === page ? "btn-primary" : "btn-secondary"}`}>
                {p}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}