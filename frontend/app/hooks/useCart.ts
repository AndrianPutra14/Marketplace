// ========================
// CART HOOK
// ========================

"use client"

import { useState, useCallback } from "react"
import type { Cart, CartItem, Product, SelectedVariant } from "../types"

const CART_STORAGE_KEY = "marketplace_cart"

function getInitialCart(): Cart {
  if (typeof window === "undefined") {
    return { items: [], totalItems: 0, totalPrice: 0, discount: 0, shippingCost: 0, grandTotal: 0 }
  }
  const stored = localStorage.getItem(CART_STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return { items: [], totalItems: 0, totalPrice: 0, discount: 0, shippingCost: 0, grandTotal: 0 }
    }
  }
  return { items: [], totalItems: 0, totalPrice: 0, discount: 0, shippingCost: 0, grandTotal: 0 }
}

function recalculate(items: CartItem[]): Cart {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + item.subtotal, 0)
  return {
    items,
    totalItems,
    totalPrice,
    discount: 0,
    shippingCost: 0,
    grandTotal: totalPrice,
  }
}

export function useCart() {
  const [cart, setCart] = useState<Cart>(getInitialCart)

  const saveCart = useCallback((newCart: Cart) => {
    setCart(newCart)
    if (typeof window !== "undefined") {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart))
    }
  }, [])

  const addToCart = useCallback(
    (product: Product, quantity: number = 1, selectedVariants: SelectedVariant[] = []) => {
      const existingIndex = cart.items.findIndex(
        (item) => item.productId === product.id
      )

      let newItems: CartItem[]

      if (existingIndex > -1) {
        newItems = cart.items.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + quantity, subtotal: (item.quantity + quantity) * product.price }
            : item
        )
      } else {
        const newItem: CartItem = {
          id: `cart_${Date.now()}`,
          productId: product.id,
          product,
          quantity,
          selectedVariants,
          subtotal: quantity * product.price,
        }
        newItems = [...cart.items, newItem]
      }

      saveCart(recalculate(newItems))
    },
    [cart, saveCart]
  )

  const removeFromCart = useCallback(
    (itemId: string) => {
      const newItems = cart.items.filter((item) => item.id !== itemId)
      saveCart(recalculate(newItems))
    },
    [cart, saveCart]
  )

  const updateQuantity = useCallback(
    (itemId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(itemId)
        return
      }
      const newItems = cart.items.map((item) =>
        item.id === itemId
          ? { ...item, quantity, subtotal: quantity * item.product.price }
          : item
      )
      saveCart(recalculate(newItems))
    },
    [cart, saveCart, removeFromCart]
  )

  const clearCart = useCallback(() => {
    saveCart({ items: [], totalItems: 0, totalPrice: 0, discount: 0, shippingCost: 0, grandTotal: 0 })
  }, [saveCart])

  return {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  }
}
