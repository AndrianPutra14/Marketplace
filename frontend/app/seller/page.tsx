"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { apiFetch, getToken, getUser } from "../lib/api"
import { formatPrice } from "../lib/utils"

const STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
  pending: { label: "Menunggu", bg: "#FEF3C7", color: "#92400E" },
  confirmed: { label: "Dikonfirmasi", bg: "#DBEAFE", color: "#1E40AF" },
  processing: { label: "Diproses", bg: "#E0E7FF", color: "#3730A3" },
  shipped: { label: "Dikirim", bg: "#FDE68A", color: "#92400E" },
  delivered: { label: "Selesai", bg: "#D1FAE5", color: "#065F46" },
  cancelled: { label: "Dibatalkan", bg: "#FEE2E2", color: "#991B1B" },
}

export default function SellerDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<any>(null)
  const [recentOrders, setRecentOrders] = useState<any[]>([])

  useEffect(() => {
    const u = getUser()
    if (!getToken() || !u || u.role !== "seller") { router.push("/auth/login"); return }
    apiFetch("/seller/dashboard").then(r => setStats(r.data)).catch(() => router.push("/"))
    apiFetch("/seller/orders?status=all").then(r => setRecentOrders((r.data || []).slice(0, 5))).catch(() => {})
  }, [router])

  if (!stats) return <section className="section" style={{ textAlign: "center" }}><p>Memuat...</p></section>

  const cards = [
    { icon: "📦", label: "Total Produk", value: stats.totalProducts, color: "var(--primary-600)" },
    { icon: "🛒", label: "Total Pesanan", value: stats.totalOrders, color: "var(--info)" },
    { icon: "💰", label: "Pendapatan", value: `Rp ${(stats.totalRevenue || 0).toLocaleString()}`, color: "var(--success)" },
    { icon: "⏳", label: "Pesanan Pending", value: stats.pendingOrders, color: "var(--warning)" },
  ]

  const menuItems = [
    { icon: "📦", title: "Produk Saya", desc: "Kelola produk", href: "/seller/products" },
    { icon: "🛒", title: "Pesanan", desc: "Kelola pesanan", href: "/seller/orders" },
    { icon: "📊", title: "Analitik", desc: "Laporan penjualan", href: "/seller/analytics" },
    { icon: "⚙️", title: "Pengaturan", desc: "Pengaturan toko", href: "/seller/settings" },
  ]

  return (
    <section className="section">
      <h1 style={{ marginBottom: 32 }}>🏪 Seller Center</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 40 }}>
        {cards.map((c, i) => (
          <div key={i} style={{ background: "white", borderRadius: "var(--radius-lg)", padding: 24, border: "1px solid var(--neutral-100)", transition: "transform 0.2s, box-shadow 0.2s" }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-md)" }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.boxShadow = "" }}>
            <span style={{ fontSize: "1.5rem" }}>{c.icon}</span>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: c.color, marginTop: 8 }}>{c.value}</div>
            <div style={{ fontSize: "0.85rem", color: "var(--neutral-500)" }}>{c.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 40 }}>
        {menuItems.map((item, i) => (
          <Link href={item.href} key={i}>
            <div className="feature-card" style={{ textAlign: "left", cursor: "pointer" }}>
              <span style={{ fontSize: "1.5rem" }}>{item.icon}</span>
              <h4 style={{ marginTop: 8 }}>{item.title}</h4>
              <p style={{ fontSize: "0.8rem" }}>{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Orders Section */}
      <div style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>📋 Pesanan Terbaru</h3>
          <Link href="/seller/orders" style={{ color: "var(--primary-600)", fontWeight: 600, fontSize: "0.9rem" }}>
            Lihat Semua →
          </Link>
        </div>

        {recentOrders.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {recentOrders.map(o => {
              const st = STATUS_MAP[o.status] || { label: o.status, bg: "#F3F4F6", color: "#374151" }
              return (
                <Link href={`/seller/orders`} key={o.id} style={{ textDecoration: "none", color: "inherit" }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "16px 20px", borderRadius: "var(--radius-md)", border: "1px solid var(--neutral-100)",
                    transition: "background 0.2s",
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = "var(--neutral-50)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "")}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16, flex: 1 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{o.order_number}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--neutral-500)", marginTop: 2 }}>
                          👤 {o.shipping_name} • 📍 {o.shipping_city}
                        </div>
                        {o.items && o.items.length > 0 && (
                          <div style={{ fontSize: "0.8rem", color: "var(--neutral-400)", marginTop: 2 }}>
                            {o.items.map((i: any) => `${i.product_title} x${i.quantity}`).join(", ")}
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{
                        padding: "4px 12px", borderRadius: "var(--radius-full)",
                        fontSize: "0.75rem", fontWeight: 600, background: st.bg, color: st.color
                      }}>
                        {st.label}
                      </span>
                      <span style={{ fontWeight: 700, color: "var(--primary-700)", whiteSpace: "nowrap" }}>
                        {formatPrice(o.total)}
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: 40, color: "var(--neutral-400)" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>📭</div>
            <p>Belum ada pesanan masuk</p>
          </div>
        )}
      </div>
    </section>
  )
}
