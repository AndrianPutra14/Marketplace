// ========================
// PRODUCT GRID COMPONENT (Placeholder)
// ========================

import type { Product } from "../../types"
import ProductCard from "./ProductCard"

interface ProductGridProps {
  products: Product[]
  columns?: 2 | 3 | 4 | 5
  isLoading?: boolean
}

export default function ProductGrid({
  products,
  columns = 4,
  isLoading = false,
}: ProductGridProps) {
  // TODO: Implement styled grid with loading skeleton
  if (isLoading) {
    return <div>Loading products...</div>
  }

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: `repeat(${columns}, 1fr)`,
      gap: 20,
    }}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
