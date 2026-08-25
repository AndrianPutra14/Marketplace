"use client"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { formatPrice } from "../../lib/utils"
import { apiFetch, getToken } from "../../lib/api"

function SuccessContent() {
  const params = useSearchParams()
  const transactionId = params.get("transaction_id") || ""
  const paramTotal = Number(params.get("total") || 0)
  const status = params.get("status") || "success"
  const [paymentInfo, setPaymentInfo] = useState<any>(null)

  useEffect(() => {
    if (transactionId && getToken()) {
      apiFetch("/payment/status", {
        method: "POST",
        body: JSON.stringify({ transaction_id: transactionId }),
      }).then(r => setPaymentInfo(r.data)).catch(() => {})
    }
  }, [transactionId])

  const isPending = status === "pending"
  const total = paymentInfo?.grand_total || paramTotal

  return (
    <section className="section" style={{ textAlign: "center", maxWidth: 560, margin: "0 auto" }}>
      <div style={{ fontSize: "4rem", marginBottom: 16 }}>{isPending ? "⏳" : "🎉"}</div>
      <h1>{isPending ? "Menunggu Pembayaran" : "Pembayaran Berhasil!"}</h1>
      <p style={{ color: "var(--neutral-500)", margin: "12px 0 24px" }}>
        {isPending
          ? "Silakan selesaikan pembayaran sesuai instruksi"
          : "Terima kasih! Pesanan Anda sedang diproses oleh seller"
        }
      </p>

      <div style={{ background: "white", borderRadius: "var(--radius-lg)", padding: 24, border: "1px solid var(--neutral-100)", marginBottom: 24, textAlign: "left" }}>
        {transactionId && (
          <div style={{ marginBottom: 16 }}>
            <span style={{ color: "var(--neutral-500)", fontSize: "0.85rem" }}>ID Transaksi</span>
            <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--neutral-700)" }}>{transactionId}</div>
          </div>
        )}

        {paymentInfo?.orders && paymentInfo.orders.length > 0 ? (
          <div style={{ marginBottom: 16 }}>
            <span style={{ color: "var(--neutral-500)", fontSize: "0.85rem" }}>Pesanan</span>
            {paymentInfo.orders.map((o: any) => (
              <div key={o.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--neutral-50)" }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--primary-700)" }}>{o.order_number}</span>
                  <span style={{
                    marginLeft: 8, padding: "2px 8px", borderRadius: "var(--radius-full)",
                    fontSize: "0.7rem", fontWeight: 600,
                    background: o.payment_status === "paid" ? "#D1FAE5" : "#FEF3C7",
                    color: o.payment_status === "paid" ? "#065F46" : "#92400E"
                  }}>
                    {o.payment_status === "paid" ? "✓ Dibayar" : "Menunggu"}
                  </span>
                </div>
                <span style={{ fontWeight: 700 }}>{formatPrice(o.total)}</span>
              </div>
            ))}
          </div>
        ) : null}

        {total > 0 && (
          <div style={{ borderTop: "2px solid var(--neutral-100)", paddingTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "var(--neutral-500)", fontSize: "0.85rem" }}>Total Pembayaran</span>
              <span style={{ fontWeight: 800, fontSize: "1.3rem", color: "var(--primary-700)" }}>{formatPrice(total)}</span>
            </div>
          </div>
        )}
      </div>

      {isPending && (
        <div style={{
          background: "#FEF3C7", borderRadius: "var(--radius-md)", padding: 16,
          marginBottom: 24, fontSize: "0.85rem", color: "#92400E", textAlign: "left"
        }}>
          <strong>⚠️ Penting:</strong> Selesaikan pembayaran sebelum batas waktu. Status pesanan akan otomatis diperbarui setelah pembayaran diterima.
        </div>
      )}

      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <Link href="/dashboard/orders"><button className="btn btn-primary">📦 Lihat Pesanan</button></Link>
        <Link href="/products"><button className="btn btn-secondary">🛍️ Belanja Lagi</button></Link>
      </div>
    </section>
  )
}

export default function CheckoutSuccessPage() {
  return <Suspense fallback={<div className="section" style={{ textAlign: "center" }}>Memuat...</div>}><SuccessContent /></Suspense>
}
