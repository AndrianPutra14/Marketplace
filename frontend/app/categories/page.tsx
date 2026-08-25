"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { apiFetch } from "../lib/api"

type Category = { id: number; name: string; slug: string; description: string; image: string; product_count: number }

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    apiFetch("/categories").then(r => setCategories(r.data)).catch(() => {})
  }, [])

  return (
    <div>
      <div className="products-page-header">
        <h1>Semua Kategori</h1>
        <p>Jelajahi produk berdasarkan kategori</p>
      </div>
      <section className="section">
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
    </div>
  )
}
