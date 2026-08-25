"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { apiFetch, getToken, getUser } from "../lib/api"
import { formatPrice } from "../lib/utils"

type CartItem = { id: number; product_id: number; title: string; price: number; image: string; quantity: number; subtotal: number; stock: number }
type CartData = { items: CartItem[]; totalItems: number; totalPrice: number; shippingCost: number; grandTotal: number }

export default function CartPage() {
  const router = useRouter()
  const [cart, setCart] = useState<CartData | null>(null)
  const [loading, setLoading] = useState(true)

  function loadCart() {
    const u = getUser()
    if (u?.role === "seller") { router.push("/seller"); return }
    if (!getToken()) { setLoading(false); return }
    apiFetch("/cart").then(r => { setCart(r.data); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { loadCart() }, [])

  async function updateQty(id: number, qty: number) {
    try { await apiFetch(`/cart/${id}`, { method: "PUT", body: JSON.stringify({ quantity: qty }) }); loadCart() } catch {}
  }

  async function removeItem(id: number) {
    try { await apiFetch(`/cart/${id}`, { method: "DELETE" }); loadCart() } catch {}
  }

  if (!getToken()) return (
    <section className="section" style={{ textAlign: "center" }}>
      <h2>Keranjang Belanja</h2>
      <p style={{ color: "var(--neutral-500)", margin: "16px 0" }}>Silakan login untuk melihat keranjang</p>
      <Link href="/auth/login"><button className="btn btn-primary">Masuk</button></Link>
    </section>
  )

  if (loading) return <section className="section" style={{ textAlign: "center" }}><p>Memuat...</p></section>

  return (
    <section className="section">
      <h1 style={{ marginBottom: 32 }}>🛒 Keranjang Belanja</h1>

      {!cart || cart.items.length === 0 ? (
        <div style={{ textAlign: "center", padding: 40 }}>
          <p style={{ fontSize: "3rem", marginBottom: 16 }}>🛒</p>
          <h3>Keranjang kosong</h3>
          <p style={{ color: "var(--neutral-500)", marginBottom: 24 }}>Yuk mulai belanja!</p>
          <Link href="/products"><button className="btn btn-primary">Lihat Produk</button></Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 32 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {cart.items.map(item => (
              <div key={item.id} style={{ display: "flex", gap: 16, padding: 20, background: "white", borderRadius: "var(--radius-md)", border: "1px solid var(--neutral-100)" }}>
                <div style={{ width: 80, height: 80, background: "var(--primary-50)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", flexShrink: 0 }}>{item.image}</div>
                <div style={{ flex: 1 }}>
                  <Link href={`/products/${item.product_id}`} style={{ fontWeight: 600, color: "var(--neutral-800)" }}>{item.title}</Link>
                  <div style={{ fontWeight: 800, color: "var(--primary-700)", marginTop: 4 }}>{formatPrice(item.price)}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                    <button onClick={() => updateQty(item.id, item.quantity - 1)} className="btn btn-sm btn-secondary" style={{ padding: "4px 12px" }}>−</button>
                    <span style={{ fontWeight: 600, minWidth: 24, textAlign: "center" }}>{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)} className="btn btn-sm btn-secondary" style={{ padding: "4px 12px" }}>+</button>
                    <button onClick={() => removeItem(item.id)} style={{ marginLeft: "auto", color: "var(--danger)", background: "none", fontSize: "0.85rem", fontWeight: 600 }}>Hapus</button>
                  </div>
                </div>
                <div style={{ fontWeight: 800, color: "var(--neutral-800)", whiteSpace: "nowrap" }}>{formatPrice(item.subtotal)}</div>
              </div>
            ))}
          </div>

          <div style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 24, height: "fit-content", position: "sticky", top: 80 }}>
            <h3 style={{ marginBottom: 20 }}>Ringkasan</h3>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: "0.9rem" }}>
              <span style={{ color: "var(--neutral-500)" }}>Subtotal ({cart.totalItems} item)</span>
              <span>{formatPrice(cart.totalPrice)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: "0.9rem" }}>
              <span style={{ color: "var(--neutral-500)" }}>Ongkir</span>
              <span style={{ color: cart.shippingCost === 0 ? "var(--success)" : undefined }}>{cart.shippingCost === 0 ? "GRATIS" : formatPrice(cart.shippingCost)}</span>
            </div>
            <div style={{ borderTop: "2px solid var(--neutral-100)", paddingTop: 12, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1.1rem" }}>
              <span>Total</span><span style={{ color: "var(--primary-700)" }}>{formatPrice(cart.grandTotal)}</span>
            </div>
            <button onClick={() => router.push("/checkout")} className="btn btn-primary" style={{ width: "100%", marginTop: 20, padding: 14 }}>
              Checkout ({cart.totalItems} item)
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
