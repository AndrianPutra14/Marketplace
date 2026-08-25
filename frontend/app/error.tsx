// ========================
// ERROR BOUNDARY (Placeholder)
// ========================

"use client"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  // TODO: Implement styled error page
  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h2>Terjadi Kesalahan</h2>
      <p>{error.message}</p>
      <button onClick={reset}>Coba Lagi</button>
    </div>
  )
}
