"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { apiFetch, getToken, getUser } from "../lib/api"
import { formatPrice } from "../lib/utils"

declare global {
  interface Window {
    snap: any
  }
}

export default function CheckoutPage() {
  const router = useRouter()
  const [cart, setCart] = useState<any>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [clientKey, setClientKey] = useState("")

  useEffect(() => {
    const u = getUser()
    if (u?.role === "seller") { router.push("/seller"); return }
    if (!getToken()) { router.push("/auth/login"); return }
    apiFetch("/cart").then(r => {
      if (r.data.items.length === 0) { router.push("/cart"); return }
      setCart(r.data)
    }).catch(() => router.push("/cart"))

    // Load Midtrans client key
    apiFetch("/payment/client-key").then(r => {
      setClientKey(r.data.clientKey)
    }).catch(() => {})
  }, [router])

  // Load Midtrans Snap.js
  useEffect(() => {
    if (!clientKey) return
    const existingScript = document.getElementById("midtrans-snap")
    if (existingScript) return

    const script = document.createElement("script")
    script.id = "midtrans-snap"
    script.src = "https://app.sandbox.midtrans.com/snap/snap.js"
    script.setAttribute("data-client-key", clientKey)
    script.async = true
    document.head.appendChild(script)

    return () => {
      // Don't remove the script on cleanup to avoid reloading
    }
  }, [clientKey])

  async function handleOrder(e: React.FormEvent) {
    e.preventDefault()
    setError(""); setLoading(true)
    try {
      // Step 1: Create order(s)
      const orderRes = await apiFetch("/orders", {
        method: "POST",
        body: JSON.stringify({
          shipping_name: name,
          shipping_phone: phone,
          shipping_address: address,
          shipping_city: city,
          payment_method: "midtrans",
          notes,
        }),
      })

      const orderIds = orderRes.data.orders
        ? orderRes.data.orders.map((o: any) => o.id)
        : [orderRes.data.id]

      // Step 2: Create Midtrans transaction
      const paymentRes = await apiFetch("/payment/create-transaction", {
        method: "POST",
        body: JSON.stringify({ order_ids: orderIds }),
      })

      const snapToken = paymentRes.data.token
      const transactionId = paymentRes.data.transaction_id

      // Step 3: Open Midtrans Snap popup
      if (window.snap) {
        setLoading(false)
        window.snap.pay(snapToken, {
          onSuccess: async function () {
            // Confirm payment with our backend (replaces webhook for localhost)
            try {
              await apiFetch("/payment/confirm", {
                method: "POST",
                body: JSON.stringify({ transaction_id: transactionId }),
              })
            } catch {}
            router.push(`/checkout/success?transaction_id=${transactionId}&total=${orderRes.data.total}`)
          },
          onPending: async function () {
            // Confirm pending status with our backend
            try {
              await apiFetch("/payment/confirm", {
                method: "POST",
                body: JSON.stringify({ transaction_id: transactionId }),
              })
            } catch {}
            router.push(`/checkout/success?transaction_id=${transactionId}&total=${orderRes.data.total}&status=pending`)
          },
          onError: function () {
            setError("Pembayaran gagal. Silakan coba lagi.")
          },
          onClose: function () {
            // User closed the popup without completing payment
            setError("Pembayaran belum diselesaikan. Anda bisa menyelesaikan pembayaran di halaman pesanan.")
          },
        })
      } else {
        // Fallback: redirect to Midtrans payment page
        window.location.href = paymentRes.data.redirect_url
      }
    } catch (e: any) {
      setError(e.message)
      setLoading(false)
    }
  }

  if (!cart) return <section className="section" style={{ textAlign: "center" }}><p>Memuat...</p></section>

  const inputStyle = { width: "100%", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "2px solid var(--neutral-200)", fontSize: "0.95rem", outline: "none" }

  return (
    <section className="section">
      <h1 style={{ marginBottom: 32 }}>Checkout</h1>
      <form onSubmit={handleOrder} style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ background: "white", borderRadius: "var(--radius-lg)", padding: 24, border: "1px solid var(--neutral-100)" }}>
            <h3 style={{ marginBottom: 16 }}>📦 Alamat Pengiriman</h3>
            {error && <div style={{ background: "#FEF2F2", color: "var(--danger)", padding: "12px 16px", borderRadius: "var(--radius-md)", marginBottom: 16, fontSize: "0.9rem" }}>{error}</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama penerima" required style={inputStyle} />
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="No. Telepon" required style={inputStyle} />
              <textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="Alamat lengkap" required rows={3} style={{ ...inputStyle, resize: "vertical" }} />
              <input value={city} onChange={e => setCity(e.target.value)} placeholder="Kota" required style={inputStyle} />
              <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Catatan (opsional)" rows={2} style={{ ...inputStyle, resize: "vertical" }} />
            </div>
          </div>

          <div style={{ background: "white", borderRadius: "var(--radius-lg)", padding: 24, border: "1px solid var(--neutral-100)" }}>
            <h3 style={{ marginBottom: 16 }}>🛒 Item Pesanan ({cart.totalItems})</h3>
            {cart.items.map((item: any) => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--neutral-100)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: "1.5rem" }}>{item.image}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{item.title}</div>
                    <div style={{ color: "var(--neutral-500)", fontSize: "0.8rem" }}>{item.quantity}x {formatPrice(item.price)}</div>
                  </div>
                </div>
                <span style={{ fontWeight: 700 }}>{formatPrice(item.subtotal)}</span>
              </div>
            ))}
          </div>

          {/* Payment Method Info */}
          <div style={{ background: "white", borderRadius: "var(--radius-lg)", padding: 24, border: "1px solid var(--neutral-100)" }}>
            <h3 style={{ marginBottom: 16 }}>💳 Metode Pembayaran</h3>
            <div style={{
              display: "flex", alignItems: "center", gap: 16, padding: 16,
              background: "linear-gradient(135deg, #002855, #004B8D)", borderRadius: "var(--radius-md)", color: "white"
            }}>
              <div style={{ fontSize: "2rem" }}>🔒</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "1rem" }}>Midtrans Payment Gateway</div>
                <div style={{ fontSize: "0.8rem", opacity: 0.8, marginTop: 2 }}>
                  Bank Transfer, E-Wallet (GoPay, ShopeePay, DANA), Kartu Kredit, dan lainnya
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ background: "white", borderRadius: "var(--radius-lg)", border: "1px solid var(--neutral-100)", padding: 24, height: "fit-content", position: "sticky", top: 80 }}>
          <h3 style={{ marginBottom: 20 }}>Ringkasan</h3>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: "0.9rem" }}><span style={{ color: "var(--neutral-500)" }}>Subtotal</span><span>{formatPrice(cart.totalPrice)}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: "0.9rem" }}><span style={{ color: "var(--neutral-500)" }}>Ongkir</span><span style={{ color: cart.shippingCost === 0 ? "var(--success)" : undefined }}>{cart.shippingCost === 0 ? "GRATIS" : formatPrice(cart.shippingCost)}</span></div>
          <div style={{ borderTop: "2px solid var(--neutral-100)", paddingTop: 12, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1.1rem" }}><span>Total</span><span style={{ color: "var(--primary-700)" }}>{formatPrice(cart.grandTotal)}</span></div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%", marginTop: 20, padding: 14 }}>
            {loading ? "Memproses..." : "💳 Bayar Sekarang"}
          </button>
          <p style={{ fontSize: "0.75rem", color: "var(--neutral-400)", textAlign: "center", marginTop: 12 }}>Pembayaran diproses secara aman oleh Midtrans</p>
        </div>
      </form>
    </section>
  )
}
