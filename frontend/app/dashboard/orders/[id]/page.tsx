"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { apiFetch, getToken } from "../../../lib/api"
import { formatPrice } from "../../../lib/utils"

const STATUS_MAP: Record<string, { label: string; bg: string; color: string; icon: string }> = {
  pending: { label: "Menunggu Pembayaran", bg: "#FEF3C7", color: "#92400E", icon: "⏳" },
  confirmed: { label: "Pesanan Dikonfirmasi", bg: "#DBEAFE", color: "#1E40AF", icon: "✅" },
  processing: { label: "Sedang Diproses", bg: "#E0E7FF", color: "#3730A3", icon: "📋" },
  shipped: { label: "Dalam Pengiriman", bg: "#FDE68A", color: "#92400E", icon: "🚚" },
  delivered: { label: "Pesanan Selesai", bg: "#D1FAE5", color: "#065F46", icon: "🎉" },
  cancelled: { label: "Pesanan Dibatalkan", bg: "#FEE2E2", color: "#991B1B", icon: "❌" },
}

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"]

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<any>(null)

  useEffect(() => {
    if (!getToken()) { router.push("/auth/login"); return }
    if (params.id) apiFetch(`/orders/${params.id}`).then(r => setOrder(r.data)).catch(() => router.push("/dashboard/orders"))
  }, [params.id, router])

  async function cancelOrder() {
    if (!confirm("Batalkan pesanan ini?")) return
    try {
      await apiFetch(`/orders/${params.id}/cancel`, { method: "PUT" })
      setOrder({ ...order, status: "cancelled" })
    } catch {}
  }

  if (!order) return <section className="section" style={{ textAlign: "center" }}><p>Memuat...</p></section>

  const st = STATUS_MAP[order.status] || { label: order.status, bg: "#F3F4F6", color: "#374151", icon: "📋" }
  const currentStep = STEPS.indexOf(order.status)
  const isCancelled = order.status === "cancelled"

  return (
    <section className="section" style={{ maxWidth: 700, margin: "0 auto" }}>
      <Link href="/dashboard/orders" style={{ color: "var(--primary-600)", fontSize: "0.9rem", fontWeight: 600 }}>
        ← Kembali ke Pesanan
      </Link>

      <h1 style={{ marginTop: 16, marginBottom: 24 }}>Detail Pesanan</h1>

      {/* Status Banner */}
      <div style={{
        background: st.bg, borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 24,
        display: "flex", alignItems: "center", gap: 16,
      }}>
        <span style={{ fontSize: "2.5rem" }}>{st.icon}</span>
        <div>
          <div style={{ fontWeight: 800, fontSize: "1.2rem", color: st.color }}>{st.label}</div>
          <div style={{ fontSize: "0.85rem", color: st.color, opacity: 0.8 }}>
            {order.order_number} • {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      {!isCancelled && (
        <div style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 24, marginBottom: 24 }}>
          <h4 style={{ marginBottom: 16 }}>Status Pesanan</h4>
          <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
            {/* Progress Line */}
            <div style={{
              position: "absolute", top: 14, left: "10%", right: "10%", height: 3,
              background: "var(--neutral-200)", borderRadius: 2,
            }}>
              <div style={{
                width: `${Math.max(0, (currentStep / (STEPS.length - 1)) * 100)}%`,
                height: "100%", background: "var(--primary-600)", borderRadius: 2,
                transition: "width 0.5s",
              }} />
            </div>
            {STEPS.map((step, i) => (
              <div key={step} style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 1 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: i <= currentStep ? "var(--primary-600)" : "var(--neutral-200)",
                  color: i <= currentStep ? "white" : "var(--neutral-400)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.7rem", fontWeight: 700,
                }}>
                  {i <= currentStep ? "✓" : i + 1}
                </div>
                <span style={{
                  fontSize: "0.7rem", marginTop: 6,
                  color: i <= currentStep ? "var(--primary-700)" : "var(--neutral-400)",
                  fontWeight: i <= currentStep ? 600 : 400,
                }}>
                  {STATUS_MAP[step]?.label.split(" ").pop()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Order Items */}
      <div style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 24, marginBottom: 24 }}>
        <h4 style={{ marginBottom: 16 }}>🛍️ Item Pesanan</h4>
        {order.items?.map((item: any) => (
          <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--neutral-50)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: "1.5rem" }}>{item.product_image}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{item.product_title}</div>
                <div style={{ color: "var(--neutral-500)", fontSize: "0.8rem" }}>{item.quantity} x {formatPrice(item.price)}</div>
              </div>
            </div>
            <span style={{ fontWeight: 700 }}>{formatPrice(item.subtotal)}</span>
          </div>
        ))}

        <div style={{ marginTop: 16, paddingTop: 16, borderTop: "2px solid var(--neutral-100)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: 6 }}>
            <span style={{ color: "var(--neutral-500)" }}>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: 6 }}>
            <span style={{ color: "var(--neutral-500)" }}>Ongkir</span>
            <span style={{ color: order.shipping_cost === 0 ? "var(--success)" : undefined }}>
              {order.shipping_cost === 0 ? "GRATIS" : formatPrice(order.shipping_cost)}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1.1rem", marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--neutral-100)" }}>
            <span>Total</span><span style={{ color: "var(--primary-700)" }}>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      <div style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 24, marginBottom: 24 }}>
        <h4 style={{ marginBottom: 16 }}>💳 Informasi Pembayaran</h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: "0.9rem" }}>
          <div>
            <span style={{ color: "var(--neutral-500)" }}>Metode</span>
            <div style={{ fontWeight: 600, textTransform: "capitalize" }}>{order.payment_method || "Midtrans"}</div>
          </div>
          <div>
            <span style={{ color: "var(--neutral-500)" }}>Status Pembayaran</span>
            <div>
              <span style={{
                padding: "3px 10px", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: 600,
                background: order.payment_status === "paid" ? "#D1FAE5" : "#FEE2E2",
                color: order.payment_status === "paid" ? "#065F46" : "#991B1B",
              }}>
                {order.payment_status === "paid" ? "✓ Sudah Bayar" : order.payment_status === "unpaid" ? "Belum Bayar" : order.payment_status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Shipping Address */}
      <div style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 24, marginBottom: 24 }}>
        <h4 style={{ marginBottom: 16 }}>📦 Alamat Pengiriman</h4>
        <div style={{ fontSize: "0.9rem", lineHeight: 1.8 }}>
          <strong>{order.shipping_name}</strong><br />
          📱 {order.shipping_phone}<br />
          {order.shipping_address}<br />
          📍 {order.shipping_city}
        </div>
        {order.notes && (
          <div style={{ marginTop: 12, padding: 12, background: "#FEF9C3", borderRadius: "var(--radius-md)", fontSize: "0.85rem" }}>
            <strong>📝 Catatan:</strong> {order.notes}
          </div>
        )}
      </div>

      {/* Seller Info */}
      {order.store_name && (
        <div style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 24, marginBottom: 24 }}>
          <h4 style={{ marginBottom: 12 }}>🏪 Toko</h4>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: "var(--radius-full)", background: "var(--primary-100)", display: "flex", alignItems: "center", justifyContent: "center" }}>🏪</div>
            <div>
              <div style={{ fontWeight: 600 }}>{order.store_name}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--neutral-500)" }}>{order.seller_name}</div>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      {order.status === "pending" && (
        <button onClick={cancelOrder} className="btn" style={{ width: "100%", background: "white", color: "var(--danger)", border: "2px solid var(--danger)", fontWeight: 700, padding: 14 }}>
          ❌ Batalkan Pesanan
        </button>
      )}
    </section>
  )
}
