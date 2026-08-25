// ========================
// PUBLIC STORE/SELLER PAGE (Placeholder)
// ========================

export default function StorePublicPage({
  params,
}: {
  params: { slug: string }
}) {
  // TODO: Store banner, logo, info
  // TODO: Store product listing with filters
  // TODO: Store rating and reviews
  // TODO: Chat with seller button
  return (
    <div style={{ padding: 20 }}>
      <h1>Toko: {params.slug}</h1>
      <p>Halaman toko penjual</p>
    </div>
  )
}
