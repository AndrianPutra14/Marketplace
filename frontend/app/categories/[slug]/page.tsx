"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { apiFetch } from "../../lib/api"
import { formatPrice } from "../../lib/utils"

export default function CategoryDetailPage() {
  const params = useParams()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.slug) {
      apiFetch(`/categories/${params.slug}/products`)
        .then(r => { setData(r.data); setLoading(false) })
        .catch(() => setLoading(false))
    }
  }, [params.slug])

  if (loading) return <div className="section" style={{ textAlign: "center" }}><p>Memuat...</p></div>
  if (!data) return <div className="section" style={{ textAlign: "center" }}><h2>Kategori tidak ditemukan</h2></div>

  return (
    <div>
      <div className="products-page-header">
        <h1>{data.category.name}</h1>
        <p>{data.category.description}</p>
      </div>
      <section className="section">
        <div className="product-grid">
          {data.products.map((p: any) => (
            <Link href={`/products/${p.id}`} key={p.id}>
              <div className="product-card">
                <div className="product-card-placeholder">{p.image}</div>
                <div className="product-card-body">
                  <div className="product-card-title">{p.title}</div>
                  <div className="product-card-price">{formatPrice(p.price)}</div>
                  <div className="product-card-meta">
                    <span className="product-card-rating">⭐ {p.rating}</span>
                    <span>• {p.sold} terjual</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {data.products.length === 0 && <p style={{ textAlign: "center", color: "var(--neutral-500)" }}>Belum ada produk di kategori ini</p>}
      </section>
    </div>
  )
}
