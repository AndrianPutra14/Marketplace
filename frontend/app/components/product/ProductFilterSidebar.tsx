// ========================
// PRODUCT FILTER SIDEBAR (Placeholder)
// ========================

"use client"

import type { ProductFilter, Category } from "../../types"

interface ProductFilterSidebarProps {
  filters: ProductFilter
  categories: Category[]
  onFilterChange: (filters: ProductFilter) => void
}

export default function ProductFilterSidebar({
  filters,
  categories,
  onFilterChange,
}: ProductFilterSidebarProps) {
  // TODO: Implement filter sidebar with category, price range, rating
  return (
    <aside>
      <h3>Filter</h3>
      {/* Category filter */}
      {/* Price range filter */}
      {/* Rating filter */}
      {/* Sort options */}
    </aside>
  )
}
