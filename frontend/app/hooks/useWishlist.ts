// ========================
// WISHLIST HOOK
// ========================

"use client"

import { useState, useCallback } from "react"
import type { Product, WishlistItem } from "../types"

const WISHLIST_STORAGE_KEY = "marketplace_wishlist"

function getInitialWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(WISHLIST_STORAGE_KEY)
  if (stored) {
    try { return JSON.parse(stored) } catch { return [] }
  }
  return []
}

export function useWishlist() {
  const [items, setItems] = useState<WishlistItem[]>(getInitialWishlist)

  const save = useCallback((newItems: WishlistItem[]) => {
    setItems(newItems)
    if (typeof window !== "undefined") {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(newItems))
    }
  }, [])

  const addToWishlist = useCallback((product: Product) => {
    const exists = items.some((item) => item.productId === product.id)
    if (exists) return
    const newItem: WishlistItem = {
      id: `wish_${Date.now()}`,
      productId: product.id,
      product,
      addedAt: new Date().toISOString(),
    }
    save([...items, newItem])
  }, [items, save])

  const removeFromWishlist = useCallback((productId: string) => {
    save(items.filter((item) => item.productId !== productId))
  }, [items, save])

  const isInWishlist = useCallback((productId: string) => {
    return items.some((item) => item.productId === productId)
  }, [items])

  const toggleWishlist = useCallback((product: Product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id)
    } else {
      addToWishlist(product)
    }
  }, [isInWishlist, addToWishlist, removeFromWishlist])

  return {
    wishlistItems: items,
    wishlistCount: items.length,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    toggleWishlist,
  }
}
