// ========================
// SKELETON/LOADING COMPONENT (Placeholder)
// ========================

interface SkeletonProps {
  width?: string | number
  height?: string | number
  borderRadius?: string
  count?: number
}

export default function Skeleton({
  width = "100%",
  height = 20,
  borderRadius = "4px",
  count = 1,
}: SkeletonProps) {
  // TODO: Implement animated skeleton loader
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            width,
            height,
            borderRadius,
            backgroundColor: "#e0e0e0",
            marginBottom: count > 1 ? 8 : 0,
          }}
        />
      ))}
    </>
  )
}
