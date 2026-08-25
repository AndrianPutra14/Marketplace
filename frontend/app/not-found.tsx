// ========================
// NOT FOUND PAGE (Placeholder)
// ========================

import Link from "next/link"

export default function NotFound() {
  // TODO: Style the 404 page with illustration
  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h1>404</h1>
      <h2>Halaman Tidak Ditemukan</h2>
      <p>Maaf, halaman yang Anda cari tidak tersedia.</p>
      <Link href="/">
        <button>Kembali ke Home</button>
      </Link>
    </div>
  )
}
