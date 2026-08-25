// ========================
// APP CONSTANTS
// ========================

export const APP_NAME = "Shenz."
export const APP_DESCRIPTION = "Marketplace terpercaya untuk semua kebutuhan Anda"
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

// Navigation
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Produk", href: "/products" },
  { label: "Kategori", href: "/categories" },
  { label: "Promo", href: "/promo" },
  { label: "About", href: "/about" },
] as const

// Pagination
export const DEFAULT_PAGE_SIZE = 20
export const PAGE_SIZE_OPTIONS = [12, 20, 40, 60] as const

// Image
export const PLACEHOLDER_IMAGE = "/images/placeholder.png"
export const MAX_UPLOAD_SIZE = 5 * 1024 * 1024 // 5MB
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

// Order Status Labels
export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Menunggu Konfirmasi",
  confirmed: "Dikonfirmasi",
  processing: "Diproses",
  shipped: "Dikirim",
  delivered: "Selesai",
  cancelled: "Dibatalkan",
  refunded: "Dikembalikan",
}

// Payment Status Labels
export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: "Belum Dibayar",
  paid: "Sudah Dibayar",
  refunded: "Dikembalikan",
  failed: "Gagal",
}

// Currency
export const CURRENCY = {
  code: "IDR",
  symbol: "Rp",
  locale: "id-ID",
} as const
