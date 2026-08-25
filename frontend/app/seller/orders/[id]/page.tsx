// ========================
// SELLER ORDER DETAIL (Placeholder)
// ========================

export default function SellerOrderDetailPage({
  params,
}: {
  params: { id: string }
}) {
  // TODO: Full order detail for seller
  // TODO: Actions: confirm order, input tracking number, mark shipped
  return (
    <div>
      <h1>Detail Pesanan #{params.id}</h1>
      <p>Informasi pesanan dari pembeli</p>
    </div>
  )
}
