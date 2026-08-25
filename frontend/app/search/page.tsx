"use client"
import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { apiFetch } from "../lib/api"
import { formatPrice } from "../lib/utils"

function SearchContent() {
  const params = useSearchParams()
  const q = params.get("q") || ""
  const [query, setQuery] = useState(q)
  const [results, setResults] = useState<any[]>([])
  const [searched, setSearched] = useState(false)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    try {
      const r = await apiFetch(`/products?search=${encodeURIComponent(query)}&limit=20`)
      setResults(r.data)
      setSearched(true)
    } catch { setResults([]); setSearched(true) }
  }

  return (
    <section className="section">
      <h1 style={{ marginBottom: 24 }}>🔍 Cari Produk</h1>
      <form onSubmit={handleSearch} style={{ display: "flex", gap: 12, marginBottom: 32 }}>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari produk..."
          style={{ flex: 1, padding: "14px 20px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "1rem", outline: "none" }} />
        <button type="submit" className="btn btn-primary">Cari</button>
      </form>

      {searched && (
        results.length > 0 ? (
          <>
            <p style={{ color: "var(--neutral-500)", marginBottom: 16 }}>Ditemukan {results.length} produk untuk &quot;{query}&quot;</p>
            <div className="product-grid">
              {results.map((p: any) => (
                <Link href={`/products/${p.id}`} key={p.id}>
                  <div className="product-card">
                    <div className="product-card-placeholder">{p.image}</div>
                    <div className="product-card-body">
                      <div className="product-card-title">{p.title}</div>
                      <div className="product-card-price">{formatPrice(p.price)}</div>
                      <div className="product-card-meta"><span className="product-card-rating">⭐ {p.rating}</span><span>• {p.sold} terjual</span></div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : <p style={{ textAlign: "center", color: "var(--neutral-500)" }}>Tidak ada produk ditemukan untuk &quot;{query}&quot;</p>
      )}
    </section>
  )
}

export default function SearchPage() {
  return <Suspense fallback={<div className="section" style={{ textAlign: "center" }}>Memuat...</div>}><SearchContent /></Suspense>
}
