"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { apiFetch, getToken } from "../lib/api"

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])

  useEffect(() => {
    if (!getToken()) { router.push("/auth/login"); return }
    apiFetch("/auth/me").then(r => setUser(r.data)).catch(() => router.push("/auth/login"))
    apiFetch("/orders?limit=5").then(r => setOrders(r.data)).catch(() => {})
  }, [router])

  if (!user) return <section className="section" style={{ textAlign: "center" }}><p>Memuat...</p></section>

  const menuItems = [
    { icon: "👤", title: "Profil", desc: "Kelola data pribadi", href: "/dashboard/profile" },
    { icon: "📦", title: "Pesanan", desc: "Riwayat pesanan", href: "/dashboard/orders" },
    { icon: "❤️", title: "Wishlist", desc: "Produk favorit", href: "/dashboard/wishlist" },
    { icon: "📍", title: "Alamat", desc: "Kelola alamat", href: "/dashboard/addresses" },
    { icon: "⚙️", title: "Pengaturan", desc: "Pengaturan akun", href: "/dashboard/settings" },
  ]

  return (
    <section className="section">
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 40, padding: 24, background: "linear-gradient(135deg, var(--primary-800), var(--primary-600))", borderRadius: "var(--radius-lg)", color: "white" }}>
        <div style={{ width: 64, height: 64, borderRadius: "var(--radius-full)", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" }}>👤</div>
        <div>
          <h2 style={{ color: "white", marginBottom: 4 }}>{user.name}</h2>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.9rem" }}>{user.email} • {user.role === "seller" ? "Seller" : "Buyer"}</p>
        </div>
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

      <h3 style={{ marginBottom: 16 }}>Pesanan Terakhir</h3>
      {orders.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {orders.map((o: any) => (
            <Link href={`/dashboard/orders/${o.id}`} key={o.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16, background: "white", borderRadius: "var(--radius-md)", border: "1px solid var(--neutral-100)" }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: "0.9rem" }}>{o.order_number}</span>
                  <span style={{ marginLeft: 12, padding: "2px 8px", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: 600, background: o.status === "delivered" ? "#D1FAE5" : o.status === "cancelled" ? "#FEE2E2" : "#FEF3C7", color: o.status === "delivered" ? "#065F46" : o.status === "cancelled" ? "#991B1B" : "#92400E" }}>
                    {o.status}
                  </span>
                </div>
                <span style={{ fontWeight: 700, color: "var(--primary-700)" }}>Rp {o.total?.toLocaleString()}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : <p style={{ color: "var(--neutral-500)" }}>Belum ada pesanan</p>}
    </section>
  )
}
