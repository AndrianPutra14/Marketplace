"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { apiFetch, getToken, getUser } from "../../lib/api"
import { formatPrice } from "../../lib/utils"

const STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
  pending: { label: "Menunggu", bg: "#FEF3C7", color: "#92400E" },
  confirmed: { label: "Dikonfirmasi", bg: "#DBEAFE", color: "#1E40AF" },
  processing: { label: "Diproses", bg: "#E0E7FF", color: "#3730A3" },
  shipped: { label: "Dikirim", bg: "#FDE68A", color: "#92400E" },
  delivered: { label: "Selesai", bg: "#D1FAE5", color: "#065F46" },
  cancelled: { label: "Dibatalkan", bg: "#FEE2E2", color: "#991B1B" },
}

const PAYMENT_STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
  unpaid: { label: "Belum Bayar", bg: "#FEE2E2", color: "#991B1B" },
  paid: { label: "Sudah Bayar", bg: "#D1FAE5", color: "#065F46" },
  refunded: { label: "Refund", bg: "#FEF3C7", color: "#92400E" },
  failed: { label: "Gagal", bg: "#FEE2E2", color: "#991B1B" },
}

export default function SellerOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [filter, setFilter] = useState("all")
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null)

  useEffect(() => {
    const u = getUser()
    if (!getToken() || !u || u.role !== "seller") { router.push("/auth/login"); return }
    apiFetch(`/seller/orders?status=${filter}`).then(r => setOrders(r.data)).catch(() => {})
  }, [filter, router])

  async function updateStatus(orderId: number, status: string) {
    try {
      await apiFetch(`/seller/orders/${orderId}/status`, { method: "PUT", body: JSON.stringify({ status }) })
      setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o))
    } catch {}
  }

  const nextStatus: Record<string, string> = { pending: "confirmed", confirmed: "processing", processing: "shipped", shipped: "delivered" }
  const nextLabel: Record<string, string> = { pending: "Konfirmasi Pesanan", confirmed: "Proses Pesanan", processing: "Kirim Pesanan", shipped: "Selesai" }

  return (
    <section className="section">
      <h1 style={{ marginBottom: 24 }}>🛒 Pesanan Masuk</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`btn btn-sm ${s === filter ? "btn-primary" : "btn-secondary"}`}>
            {s === "all" ? "Semua" : STATUS_MAP[s]?.label || s}
          </button>
        ))}
      </div>

      {orders.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map(o => {
            const st = STATUS_MAP[o.status] || { label: o.status, bg: "#F3F4F6", color: "#374151" }
            const ps = PAYMENT_STATUS_MAP[o.payment_status] || { label: o.payment_status || "Unknown", bg: "#F3F4F6", color: "#374151" }
            const next = nextStatus[o.status]
            const isExpanded = expandedOrder === o.id

            return (
              <div key={o.id} style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", overflow: "hidden" }}>
                {/* Order Header */}
                <div
                  onClick={() => setExpandedOrder(isExpanded ? null : o.id)}
                  style={{ padding: 20, cursor: "pointer", transition: "background 0.2s" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--neutral-50)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "")}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontWeight: 700, fontSize: "1rem" }}>{o.order_number}</span>
                      <span style={{ padding: "4px 12px", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: 600, background: st.bg, color: st.color }}>{st.label}</span>
                      <span style={{ padding: "4px 12px", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: 600, background: ps.bg, color: ps.color }}>{ps.label}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontWeight: 800, color: "var(--primary-700)", fontSize: "1.1rem" }}>{formatPrice(o.total)}</span>
                      <span style={{ fontSize: "1.2rem", transition: "transform 0.2s", transform: isExpanded ? "rotate(180deg)" : "" }}>▼</span>
                    </div>
                  </div>

                  {/* Buyer Info Summary */}
                  <div style={{ display: "flex", gap: 16, fontSize: "0.85rem", color: "var(--neutral-500)" }}>
                    <span>👤 {o.shipping_name}</span>
                    <span>📱 {o.shipping_phone}</span>
                    <span>📍 {o.shipping_city}</span>
                    <span>📅 {new Date(o.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div style={{ borderTop: "1px solid var(--neutral-100)", padding: 20 }}>
                    {/* Buyer Details */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
                      <div style={{ background: "var(--neutral-50)", borderRadius: "var(--radius-md)", padding: 16 }}>
                        <h4 style={{ marginBottom: 12, fontSize: "0.9rem", color: "var(--neutral-700)" }}>👤 Info Pembeli</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "0.85rem" }}>
                          <div><strong>Nama:</strong> {o.shipping_name}</div>
                          <div><strong>Telepon:</strong> <a href={`tel:${o.shipping_phone}`} style={{ color: "var(--primary-600)" }}>{o.shipping_phone}</a></div>
                        </div>
                      </div>
                      <div style={{ background: "var(--neutral-50)", borderRadius: "var(--radius-md)", padding: 16 }}>
                        <h4 style={{ marginBottom: 12, fontSize: "0.9rem", color: "var(--neutral-700)" }}>📦 Alamat Pengiriman</h4>
                        <div style={{ fontSize: "0.85rem", lineHeight: 1.6 }}>
                          {o.shipping_address}<br />
                          {o.shipping_city}
                        </div>
                      </div>
                    </div>

                    {/* Order Items */}
                    <h4 style={{ marginBottom: 12, fontSize: "0.9rem", color: "var(--neutral-700)" }}>🛍️ Item Pesanan</h4>
                    <div style={{ marginBottom: 16 }}>
                      {o.items?.map((item: any) => (
                        <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--neutral-100)" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <span style={{ fontSize: "1.5rem" }}>{item.product_image}</span>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{item.product_title}</div>
                              <div style={{ color: "var(--neutral-500)", fontSize: "0.8rem" }}>{item.quantity}x {formatPrice(item.price)}</div>
                            </div>
                          </div>
                          <span style={{ fontWeight: 700 }}>{formatPrice(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Order Summary */}
                    <div style={{ background: "var(--neutral-50)", borderRadius: "var(--radius-md)", padding: 16, marginBottom: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 8 }}>
                        <span style={{ color: "var(--neutral-500)" }}>Subtotal</span>
                        <span>{formatPrice(o.subtotal)}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 8 }}>
                        <span style={{ color: "var(--neutral-500)" }}>Ongkir</span>
                        <span style={{ color: o.shipping_cost === 0 ? "var(--success)" : undefined }}>{o.shipping_cost === 0 ? "GRATIS" : formatPrice(o.shipping_cost)}</span>
                      </div>
                      <div style={{ borderTop: "2px solid var(--neutral-200)", paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1rem" }}>
                        <span>Total</span>
                        <span style={{ color: "var(--primary-700)" }}>{formatPrice(o.total)}</span>
                      </div>
                    </div>

                    {/* Notes */}
                    {o.notes && (
                      <div style={{ background: "#FEF9C3", borderRadius: "var(--radius-md)", padding: 12, marginBottom: 16, fontSize: "0.85rem" }}>
                        <strong>📝 Catatan:</strong> {o.notes}
                      </div>
                    )}

                    {/* Action Button */}
                    {next && (
                      <button
                        onClick={(e) => { e.stopPropagation(); updateStatus(o.id, next) }}
                        className="btn btn-primary"
                        style={{ width: "100%", padding: 14 }}
                      >
                        ✅ {nextLabel[o.status] || next}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : <p style={{ textAlign: "center", color: "var(--neutral-500)", padding: 40 }}>Belum ada pesanan</p>}
    </section>
  )
}
