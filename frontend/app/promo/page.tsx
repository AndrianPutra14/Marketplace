"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { apiFetch } from "../lib/api"
import { formatPrice } from "../lib/utils"

export default function PromoPage() {
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    apiFetch("/products?limit=50").then(r => {
      setProducts(r.data.filter((p: any) => p.compare_price > p.price))
    }).catch(() => {})
  }, [])

  return (
    <div>
      <div className="products-page-header" style={{ background: "linear-gradient(160deg, #7c2d12, #ea580c)" }}>
        <h1>🔥 Promo & Diskon</h1>
        <p>Jangan lewatkan penawaran terbaik!</p>
      </div>
      <section className="section">
        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((p: any) => {
              const disc = Math.round(((p.compare_price - p.price) / p.compare_price) * 100)
              return (
                <Link href={`/products/${p.id}`} key={p.id}>
                  <div className="product-card">
                    <div className="product-card-placeholder">{p.image}</div>
                    <div className="product-card-badge">-{disc}%</div>
                    <div className="product-card-body">
                      <div className="product-card-title">{p.title}</div>
                      <div className="product-card-price">{formatPrice(p.price)}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--neutral-400)", textDecoration: "line-through" }}>{formatPrice(p.compare_price)}</div>
                      <div className="product-card-meta"><span className="product-card-rating">⭐ {p.rating}</span><span>• {p.sold} terjual</span></div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : <p style={{ textAlign: "center", color: "var(--neutral-500)" }}>Belum ada promo saat ini</p>}
      </section>
    </div>
  )
}
