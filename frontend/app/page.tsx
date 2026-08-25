"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { apiFetch } from "./lib/api"
import { formatPrice } from "./lib/utils"

type Product = {
  id: number; title: string; price: number; compare_price: number; image: string;
  rating: number; sold: number; review_count: number; is_featured: number;
}

type Category = { id: number; name: string; slug: string; image: string; product_count: number }

const FEATURES = [
  { icon: "🚚", title: "Gratis Ongkir", desc: "Pembelian di atas Rp100rb" },
  { icon: "🔒", title: "Pembayaran Aman", desc: "100% transaksi terenkripsi" },
  { icon: "↩️", title: "Garansi Return", desc: "7 hari pengembalian mudah" },
  { icon: "💬", title: "Support 24/7", desc: "Tim support siap membantu" },
]

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    apiFetch("/products?featured=true&limit=4").then(r => setProducts(r.data)).catch(() => {})
    apiFetch("/categories").then(r => setCategories(r.data)).catch(() => {})
  }, [])

  return (
    <div>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <div className="hero-badge">🔥 Promo Spesial Bulan Ini</div>
            <h1>Belanja Mudah,<br />Harga <span className="highlight">Terbaik</span></h1>
            <p className="hero-desc">Temukan ribuan produk berkualitas dari seller terpercaya. Belanja aman dengan jaminan pengembalian 7 hari.</p>
            <div className="hero-actions">
              <Link href="/products"><button className="btn btn-accent btn-lg">Mulai Belanja</button></Link>
              <Link href="/seller"><button className="btn btn-lg" style={{ background: "rgba(255,255,255,0.1)", color: "white", border: "2px solid rgba(255,255,255,0.25)" }}>Jadi Seller</button></Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><h3>10K+</h3><p>Produk</p></div>
              <div className="hero-stat"><h3>5K+</h3><p>Seller</p></div>
              <div className="hero-stat"><h3>50K+</h3><p>Customer</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h4>{f.title}</h4><p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="section-header-row">
            <div><h2>Jelajahi Kategori</h2><p style={{ color: "var(--neutral-500)" }}>Temukan produk sesuai kebutuhan</p></div>
            <Link href="/categories"><button className="btn btn-secondary btn-sm">Lihat Semua</button></Link>
          </div>
          <div className="categories-grid">
            {categories.map(cat => (
              <Link href={`/categories/${cat.slug}`} key={cat.id}>
                <div className="category-card">
                  <span className="cat-icon">{cat.image}</span>
                  <h4>{cat.name}</h4>
                  <p>{cat.product_count} produk</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="section-header-row">
            <div><h2>Produk Unggulan</h2><p style={{ color: "var(--neutral-500)" }}>Pilihan terbaik untuk Anda</p></div>
            <Link href="/products"><button className="btn btn-secondary btn-sm">Lihat Semua</button></Link>
          </div>
          <div className="product-grid">
            {products.map(p => (
              <Link href={`/products/${p.id}`} key={p.id}>
                <div className="product-card">
                  <div className="product-card-placeholder">{p.image}</div>
                  {p.compare_price > p.price && (
                    <div className="product-card-badge">-{Math.round(((p.compare_price - p.price) / p.compare_price) * 100)}%</div>
                  )}
                  <div className="product-card-body">
                    <div className="product-card-title">{p.title}</div>
                    <div className="product-card-price">{formatPrice(p.price)}</div>
                    {p.compare_price > p.price && (
                      <div style={{ fontSize: "0.8rem", color: "var(--neutral-400)", textDecoration: "line-through" }}>{formatPrice(p.compare_price)}</div>
                    )}
                    <div className="product-card-meta">
                      <span className="product-card-rating">⭐ {p.rating}</span>
                      <span>• {p.sold} terjual</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="cta-banner">
          <h2>Mulai Berjualan di Shenz.</h2>
          <p>Jangkau ribuan pembeli dan kembangkan bisnis Anda. Gratis tanpa biaya!</p>
          <Link href="/auth/register"><button className="btn btn-accent btn-lg" style={{ position: "relative" }}>Daftar Jadi Seller 🚀</button></Link>
        </div>
      </section>
    </div>
  )
}