// ========================
// TOAST / NOTIFICATION COMPONENT (Placeholder)
// ========================

"use client"

export type ToastType = "success" | "error" | "warning" | "info"

interface ToastProps {
  message: string
  type?: ToastType
  isVisible: boolean
  onClose: () => void
}

export default function Toast({
  message,
  type = "info",
  isVisible,
  onClose,
}: ToastProps) {
  if (!isVisible) return null

  // TODO: Implement animated toast notification
  return (
    <div>
      <span>{message}</span>
      <button onClick={onClose}>✕</button>
    </div>
  )
}
