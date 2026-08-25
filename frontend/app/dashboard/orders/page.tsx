"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { apiFetch, getToken } from "../../lib/api"
import { formatPrice } from "../../lib/utils"

const STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
  pending: { label: "Menunggu", bg: "#FEF3C7", color: "#92400E" },
  confirmed: { label: "Dikonfirmasi", bg: "#DBEAFE", color: "#1E40AF" },
  processing: { label: "Diproses", bg: "#E0E7FF", color: "#3730A3" },
  shipped: { label: "Dikirim", bg: "#FDE68A", color: "#92400E" },
  delivered: { label: "Selesai", bg: "#D1FAE5", color: "#065F46" },
  cancelled: { label: "Dibatalkan", bg: "#FEE2E2", color: "#991B1B" },
}

const PAYMENT_MAP: Record<string, { label: string; bg: string; color: string }> = {
  unpaid: { label: "Belum Bayar", bg: "#FEE2E2", color: "#991B1B" },
  paid: { label: "Sudah Bayar", bg: "#D1FAE5", color: "#065F46" },
  refunded: { label: "Refund", bg: "#FEF3C7", color: "#92400E" },
  failed: { label: "Gagal", bg: "#FEE2E2", color: "#991B1B" },
}

export default function OrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [filter, setFilter] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!getToken()) { router.push("/auth/login"); return }
    setLoading(true)
    apiFetch(`/orders?status=${filter}`)
      .then(r => { setOrders(r.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [filter, router])

  async function cancelOrder(orderId: number) {
    if (!confirm("Yakin ingin membatalkan pesanan ini?")) return
    try {
      await apiFetch(`/orders/${orderId}/cancel`, { method: "PUT" })
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: "cancelled" } : o))
    } catch {}
  }

  return (
    <section className="section">
      <h1 style={{ marginBottom: 24 }}>📦 Pesanan Saya</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`btn btn-sm ${s === filter ? "btn-primary" : "btn-secondary"}`}>
            {s === "all" ? "Semua" : STATUS_MAP[s]?.label || s}
          </button>
        ))}
      </div>

      {loading ? <p>Memuat...</p> : orders.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map((o: any) => {
            const st = STATUS_MAP[o.status] || { label: o.status, bg: "#F3F4F6", color: "#374151" }
            const ps = PAYMENT_MAP[o.payment_status] || { label: o.payment_status || "-", bg: "#F3F4F6", color: "#374151" }
            return (
              <div key={o.id} style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 20, transition: "box-shadow 0.2s" }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = "var(--shadow-md)")}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = "")}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700 }}>{o.order_number}</span>
                    <span style={{ padding: "3px 10px", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: 600, background: st.bg, color: st.color }}>{st.label}</span>
                    <span style={{ padding: "3px 10px", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: 600, background: ps.bg, color: ps.color }}>{ps.label}</span>
                  </div>
                  <span style={{ fontSize: "0.8rem", color: "var(--neutral-400)" }}>
                    {new Date(o.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>

                {/* Seller info */}
                {o.store_name && (
                  <div style={{ fontSize: "0.8rem", color: "var(--neutral-500)", marginBottom: 8 }}>
                    🏪 {o.store_name}
                  </div>
                )}

                {o.items && o.items.slice(0, 3).map((item: any) => (
                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.9rem", padding: "6px 0", color: "var(--neutral-600)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: "1.2rem" }}>{item.product_image}</span>
                      <span>{item.product_title} x{item.quantity}</span>
                    </div>
                    <span>{formatPrice(item.subtotal)}</span>
                  </div>
                ))}
                {o.items && o.items.length > 3 && (
                  <div style={{ fontSize: "0.8rem", color: "var(--neutral-400)", padding: "4px 0" }}>
                    +{o.items.length - 3} item lainnya
                  </div>
                )}

                <div style={{ borderTop: "1px solid var(--neutral-100)", marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontWeight: 700 }}>Total: </span>
                    <span style={{ fontWeight: 800, color: "var(--primary-700)" }}>{formatPrice(o.total)}</span>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {o.status === "pending" && (
                      <button onClick={() => cancelOrder(o.id)} className="btn btn-sm" style={{ color: "var(--danger)", border: "1px solid var(--danger)", background: "white", fontSize: "0.8rem" }}>
                        Batalkan
                      </button>
                    )}
                    <Link href={`/dashboard/orders/${o.id}`}>
                      <button className="btn btn-sm btn-secondary" style={{ fontSize: "0.8rem" }}>
                        Detail →
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : <p style={{ textAlign: "center", color: "var(--neutral-500)", padding: 40 }}>Belum ada pesanan</p>}
    </section>
  )
}
