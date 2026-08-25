// ========================
// SEARCH HOOK
// ========================

"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import type { Product } from "../types"

export function useSearch() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Product[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const search = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([])
      setIsOpen(false)
      return
    }

    setIsSearching(true)
    try {
      // TODO: Replace with actual API call
      const res = await fetch("https://fakestoreapi.com/products")
      const data: Product[] = await res.json()
      const filtered = data.filter((p) =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setResults(filtered)
      setIsOpen(true)
    } catch (error) {
      console.error("Search error:", error)
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      search(query)
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, search])

  const clearSearch = useCallback(() => {
    setQuery("")
    setResults([])
    setIsOpen(false)
  }, [])

  return {
    query,
    setQuery,
    results,
    isSearching,
    isOpen,
    setIsOpen,
    clearSearch,
  }
}
