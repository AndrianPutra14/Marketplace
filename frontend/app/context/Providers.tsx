// ========================
// ROOT PROVIDERS
// ========================

"use client"

import type { ReactNode } from "react"
import { CartProvider } from "./CartContext"
import { AuthProvider } from "./AuthContext"
import { WishlistProvider } from "./WishlistContext"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          {children}
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  )
}
