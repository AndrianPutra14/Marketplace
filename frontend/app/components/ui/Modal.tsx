// ========================
// MODAL COMPONENT (Placeholder)
// ========================

"use client"

import type { ReactNode } from "react"

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  size?: "sm" | "md" | "lg" | "xl"
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}: ModalProps) {
  if (!isOpen) return null

  // TODO: Implement styled modal with backdrop and animation
  return (
    <div onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        {title && <h3>{title}</h3>}
        <button onClick={onClose}>✕</button>
        {children}
      </div>
    </div>
  )
}
