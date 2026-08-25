// ========================
// CARD COMPONENT (Placeholder)
// ========================

import type { ReactNode, HTMLAttributes } from "react"

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  padding?: "none" | "sm" | "md" | "lg"
  hoverable?: boolean
}

export default function Card({
  children,
  padding = "md",
  hoverable = false,
  ...props
}: CardProps) {
  // TODO: Implement styled card
  return <div {...props}>{children}</div>
}
