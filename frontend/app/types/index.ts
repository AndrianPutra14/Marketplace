// ========================
// MARKETPLACE TYPE DEFINITIONS
// ========================

// --- Product Types ---
export type Product = {
  id: string
  title: string
  slug: string
  description: string
  price: number
  compareAtPrice?: number
  images: string[]
  thumbnail: string
  categoryId: string
  category: Category
  sellerId: string
  seller: Seller
  stock: number
  sold: number
  rating: number
  reviewCount: number
  variants: ProductVariant[]
  tags: string[]
  isActive: boolean
  isFeatured: boolean
  createdAt: string
  updatedAt: string
}

export type ProductVariant = {
  id: string
  name: string
  options: VariantOption[]
}

export type VariantOption = {
  id: string
  label: string
  value: string
  priceModifier: number
  stock: number
  image?: string
}

// --- Category Types ---
export type Category = {
  id: string
  name: string
  slug: string
  description: string
  image: string
  parentId?: string
  children?: Category[]
  productCount: number
}

// --- User & Auth Types ---
export type User = {
  id: string
  name: string
  email: string
  avatar?: string
  phone?: string
  role: "buyer" | "seller" | "admin"
  isVerified: boolean
  createdAt: string
}

export type AuthState = {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

// --- Seller Types ---
export type Seller = {
  id: string
  userId: string
  storeName: string
  storeSlug: string
  storeLogo?: string
  storeBanner?: string
  storeDescription: string
  rating: number
  totalProducts: number
  totalSales: number
  joinedAt: string
  isVerified: boolean
  location: string
}

// --- Cart Types ---
export type CartItem = {
  id: string
  productId: string
  product: Product
  quantity: number
  selectedVariants: SelectedVariant[]
  subtotal: number
}

export type SelectedVariant = {
  variantId: string
  optionId: string
  label: string
  value: string
}

export type Cart = {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  discount: number
  shippingCost: number
  grandTotal: number
}

// --- Order Types ---
export type Order = {
  id: string
  orderNumber: string
  buyerId: string
  sellerId: string
  items: OrderItem[]
  status: OrderStatus
  shippingAddress: Address
  shippingMethod: ShippingMethod
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  subtotal: number
  shippingCost: number
  discount: number
  total: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export type OrderItem = {
  id: string
  productId: string
  productTitle: string
  productImage: string
  quantity: number
  price: number
  selectedVariants: SelectedVariant[]
  subtotal: number
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"

export type PaymentStatus =
  | "unpaid"
  | "paid"
  | "refunded"
  | "failed"

// --- Address Types ---
export type Address = {
  id: string
  userId: string
  label: string
  recipientName: string
  phone: string
  street: string
  city: string
  province: string
  postalCode: string
  isDefault: boolean
}

// --- Shipping Types ---
export type ShippingMethod = {
  id: string
  name: string
  courier: string
  estimatedDays: string
  cost: number
}

// --- Payment Types ---
export type PaymentMethod = {
  id: string
  name: string
  type: "bank_transfer" | "ewallet" | "cod" | "credit_card" | "virtual_account"
  icon: string
  isActive: boolean
}

// --- Review Types ---
export type Review = {
  id: string
  productId: string
  userId: string
  user: Pick<User, "id" | "name" | "avatar">
  rating: number
  comment: string
  images: string[]
  createdAt: string
}

// --- Wishlist Types ---
export type WishlistItem = {
  id: string
  productId: string
  product: Product
  addedAt: string
}

// --- Chat Types ---
export type ChatRoom = {
  id: string
  buyerId: string
  sellerId: string
  lastMessage: string
  lastMessageAt: string
  unreadCount: number
}

export type ChatMessage = {
  id: string
  roomId: string
  senderId: string
  message: string
  type: "text" | "image" | "product"
  isRead: boolean
  createdAt: string
}

// --- Notification Types ---
export type Notification = {
  id: string
  userId: string
  title: string
  message: string
  type: "order" | "promo" | "system" | "chat"
  isRead: boolean
  link?: string
  createdAt: string
}

// --- Promo & Voucher Types ---
export type Voucher = {
  id: string
  code: string
  description: string
  discountType: "percentage" | "fixed"
  discountValue: number
  minPurchase: number
  maxDiscount?: number
  usageLimit: number
  usedCount: number
  validFrom: string
  validUntil: string
  isActive: boolean
}

// --- Banner Types ---
export type Banner = {
  id: string
  title: string
  image: string
  link: string
  isActive: boolean
  order: number
}

// --- Pagination & Filter ---
export type PaginatedResponse<T> = {
  data: T[]
  meta: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
  }
}

export type ProductFilter = {
  search?: string
  categoryId?: string
  minPrice?: number
  maxPrice?: number
  rating?: number
  sortBy?: "newest" | "price_asc" | "price_desc" | "best_selling" | "rating"
  page?: number
  limit?: number
}

// --- API Response ---
export type ApiResponse<T> = {
  success: boolean
  data: T
  message: string
  errors?: Record<string, string[]>
}
