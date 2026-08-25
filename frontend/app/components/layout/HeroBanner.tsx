// ========================
// HERO BANNER / CAROUSEL COMPONENT (Placeholder)
// ========================

"use client"

import { useState, useEffect } from "react"
import type { Banner } from "../../types"

interface HeroBannerProps {
  banners: Banner[]
  autoPlay?: boolean
  interval?: number
}

export default function HeroBanner({
  banners,
  autoPlay = true,
  interval = 5000,
}: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (!autoPlay || banners.length <= 1) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length)
    }, interval)
    return () => clearInterval(timer)
  }, [autoPlay, interval, banners.length])

  // TODO: Implement styled hero carousel with transitions
  return (
    <div>
      {banners.length > 0 && (
        <div>
          <img src={banners[activeIndex].image} alt={banners[activeIndex].title} />
        </div>
      )}
      <div>
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveIndex(i)}
            style={{ opacity: i === activeIndex ? 1 : 0.5 }}
          >
            •
          </button>
        ))}
      </div>
    </div>
  )
}
