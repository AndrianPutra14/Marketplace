// ========================
// BUYER DASHBOARD LAYOUT
// ========================

"use client"

import { useEffect } from "react"
import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { getUser } from "../lib/api"

const sidebarLinks = [
  { href: "/dashboard", icon: "🏠", label: "Dashboard" },
  { href: "/dashboard/orders", icon: "📦", label: "Pesanan" },
  { href: "/dashboard/wishlist", icon: "❤️", label: "Wishlist" },
  { href: "/dashboard/profile", icon: "👤", label: "Profil" },
  { href: "/dashboard/addresses", icon: "📍", label: "Alamat" },
  { href: "/dashboard/settings", icon: "⚙️", label: "Pengaturan" },
]

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const u = getUser()
    if (u?.role === "seller") { router.push("/seller"); return }
    if (!u) { router.push("/auth/login") }
  }, [])

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside style={{
        width: 260, padding: 20, borderRight: "1px solid var(--neutral-100)",
        background: "white", position: "sticky", top: 0, height: "100vh",
        display: "flex", flexDirection: "column",
      }}>
        <h3 style={{ fontSize: "1.2rem", marginBottom: 24 }}>👤 Akun Saya</h3>
        <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {sidebarLinks.map(link => {
            const isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href))
            return (
              <Link href={link.href} key={link.href} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 14px", borderRadius: "var(--radius-md)",
                color: isActive ? "var(--primary-700)" : "var(--neutral-600)",
                background: isActive ? "var(--primary-50)" : "transparent",
                fontWeight: isActive ? 700 : 500,
                fontSize: "0.9rem",
                textDecoration: "none",
                transition: "all 0.15s",
              }}>
                <span>{link.icon}</span>
                {link.label}
              </Link>
            )
          })}
        </nav>
        <Link href="/" style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "10px 14px", borderRadius: "var(--radius-md)",
          color: "var(--neutral-500)", fontSize: "0.85rem",
          textDecoration: "none",
        }}>
          ← Kembali ke Toko
        </Link>
      </aside>
      <main style={{ flex: 1, padding: 20, background: "var(--neutral-50)", minHeight: "100vh" }}>
        {children}
      </main>
    </div>
  )
}
