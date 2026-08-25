// ========================
// DROPDOWN COMPONENT (Placeholder)
// ========================

"use client"

import { useState, type ReactNode } from "react"

interface DropdownItem {
  label: string
  value: string
  icon?: ReactNode
  onClick?: () => void
}

interface DropdownProps {
  trigger: ReactNode
  items: DropdownItem[]
  align?: "left" | "right"
}

export default function Dropdown({ trigger, items, align = "left" }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)

  // TODO: Implement styled dropdown
  return (
    <div>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>
      {isOpen && (
        <div>
          {items.map((item) => (
            <button key={item.value} onClick={() => { item.onClick?.(); setIsOpen(false) }}>
              {item.icon} {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
