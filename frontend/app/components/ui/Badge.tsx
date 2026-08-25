// ========================
// BADGE COMPONENT (Placeholder)
// ========================

import type { ReactNode } from "react"

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info"

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
}

export default function Badge({ children, variant = "default" }: BadgeProps) {
  // TODO: Implement styled badge
  return <span>{children}</span>
}
