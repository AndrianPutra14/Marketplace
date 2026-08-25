"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { useAuthContext } from "../context/AuthContext"

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { user, isAuthenticated, logout } = useAuthContext()

  useEffect(() => { setMounted(true) }, [])

  const isSeller = mounted && isAuthenticated && user?.role === "seller"

  function handleLogout() {
    logout()
    window.location.href = "/"
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href={isSeller ? "/seller" : "/"} className="navbar-logo">
          Shenz<span>.</span>
        </Link>

        <div className="navbar-links">
          {isSeller ? (
            <>
              <Link href="/seller" className="navbar-link">Dashboard</Link>
              <Link href="/seller/products" className="navbar-link">Produk</Link>
              <Link href="/seller/orders" className="navbar-link">Pesanan</Link>
              <Link href="/seller/analytics" className="navbar-link">Analitik</Link>
            </>
          ) : (
            <>
              <Link href="/" className="navbar-link">Home</Link>
              <Link href="/products" className="navbar-link">Produk</Link>
              <Link href="/categories" className="navbar-link">Kategori</Link>
              <Link href="/promo" className="navbar-link">Promo</Link>
              <Link href="/about" className="navbar-link">About</Link>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {!isSeller && (
            <>
              <Link href="/search">
                <button className="navbar-icon-btn" aria-label="Search">🔍</button>
              </Link>
              <Link href="/cart">
                <button className="navbar-icon-btn" aria-label="Cart">🛒</button>
              </Link>
            </>
          )}

          {mounted && isAuthenticated && user ? (
            <>
              <Link href={isSeller ? "/seller" : "/dashboard"}>
                <button className="btn btn-sm" style={{ background: "rgba(255,255,255,0.15)", color: "white", fontSize: "0.8rem" }}>
                  {isSeller ? "🏪" : "👤"} {user.name.split(" ")[0]}
                </button>
              </Link>
              <button onClick={handleLogout} className="navbar-icon-btn" aria-label="Logout" title="Logout">🚪</button>
            </>
          ) : mounted ? (
            <Link href="/auth/login">
              <button className="btn btn-sm" style={{ background: "rgba(255,255,255,0.15)", color: "white", fontSize: "0.8rem" }}>
                Masuk
              </button>
            </Link>
          ) : null}

          <button className="navbar-hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        {isSeller ? (
          <>
            <Link href="/seller" className="navbar-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>
            <Link href="/seller/products" className="navbar-link" onClick={() => setMenuOpen(false)}>Produk</Link>
            <Link href="/seller/orders" className="navbar-link" onClick={() => setMenuOpen(false)}>Pesanan</Link>
            <Link href="/seller/analytics" className="navbar-link" onClick={() => setMenuOpen(false)}>Analitik</Link>
          </>
        ) : (
          <>
            <Link href="/" className="navbar-link" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link href="/products" className="navbar-link" onClick={() => setMenuOpen(false)}>Produk</Link>
            <Link href="/categories" className="navbar-link" onClick={() => setMenuOpen(false)}>Kategori</Link>
            <Link href="/promo" className="navbar-link" onClick={() => setMenuOpen(false)}>Promo</Link>
            <Link href="/about" className="navbar-link" onClick={() => setMenuOpen(false)}>About</Link>
          </>
        )}
        {mounted && isAuthenticated && user ? (
          <button className="navbar-link" onClick={() => { handleLogout(); setMenuOpen(false) }} style={{ textAlign: "left", background: "none", width: "100%" }}>Logout</button>
        ) : mounted ? (
          <Link href="/auth/login" className="navbar-link" onClick={() => setMenuOpen(false)}>Masuk / Daftar</Link>
        ) : null}
      </div>
    </nav>
  )
}