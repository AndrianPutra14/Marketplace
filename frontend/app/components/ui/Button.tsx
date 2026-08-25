// ========================
// BUTTON COMPONENT (Placeholder)
// ========================

import type { ButtonHTMLAttributes, ReactNode } from "react"

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger"
type ButtonSize = "sm" | "md" | "lg"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  fullWidth?: boolean
}

export default function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  fullWidth = false,
  ...props
}: ButtonProps) {
  // TODO: Implement styled button
  return (
    <button {...props}>
      {isLoading ? "Loading..." : children}
    </button>
  )
}
