// ========================
// PRODUCT CARD COMPONENT (Placeholder)
// ========================

import type { Product } from "../../types"

interface ProductCardProps {
  product: Product
  variant?: "default" | "compact" | "horizontal"
  showSeller?: boolean
  showWishlist?: boolean
}

export default function ProductCard({
  product,
  variant = "default",
  showSeller = false,
  showWishlist = true,
}: ProductCardProps) {
  // TODO: Implement styled product card
  return (
    <div>
      <img src={product.thumbnail} alt={product.title} />
      <h4>{product.title}</h4>
      <p>Rp {product.price}</p>
    </div>
  )
}
