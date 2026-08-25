// ========================
// PRODUCT REVIEW LIST (Placeholder)
// ========================

import type { Review } from "../../types"

interface ProductReviewsProps {
  reviews: Review[]
  averageRating: number
  totalReviews: number
}

export default function ProductReviews({
  reviews,
  averageRating,
  totalReviews,
}: ProductReviewsProps) {
  // TODO: Implement review list with star ratings and images
  return (
    <div>
      <h3>Ulasan ({totalReviews})</h3>
      <p>Rating: {averageRating}/5</p>
      {reviews.map((review) => (
        <div key={review.id}>
          <strong>{review.user.name}</strong>
          <p>{review.comment}</p>
        </div>
      ))}
    </div>
  )
}
