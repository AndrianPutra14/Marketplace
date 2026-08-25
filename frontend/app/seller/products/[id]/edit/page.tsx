// ========================
// EDIT PRODUCT PAGE (Placeholder)
// ========================

"use client"

export default function EditProductPage({
  params,
}: {
  params: { id: string }
}) {
  // TODO: Pre-filled product form for editing
  return (
    <div>
      <h1>Edit Produk #{params.id}</h1>
      <p>Update informasi produk</p>
    </div>
  )
}
