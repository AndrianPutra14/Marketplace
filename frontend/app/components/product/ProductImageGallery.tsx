// ========================
// PRODUCT IMAGE GALLERY (Placeholder)
// ========================

"use client"

import { useState } from "react"

interface ProductImageGalleryProps {
  images: string[]
  title: string
}

export default function ProductImageGallery({
  images,
  title,
}: ProductImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  // TODO: Implement image gallery with zoom and thumbnails
  return (
    <div>
      <img src={images[activeIndex]} alt={title} />
      <div>
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`${title} ${i + 1}`}
            onClick={() => setActiveIndex(i)}
            style={{ opacity: i === activeIndex ? 1 : 0.5, cursor: "pointer" }}
          />
        ))}
      </div>
    </div>
  )
}
