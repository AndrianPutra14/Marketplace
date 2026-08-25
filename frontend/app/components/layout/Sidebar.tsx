// ========================
// SIDEBAR COMPONENT (Placeholder)
// ========================

import type { ReactNode } from "react"
import Link from "next/link"

interface SidebarItem {
  label: string
  href: string
  icon?: ReactNode
  badge?: string | number
}

interface SidebarProps {
  title: string
  items: SidebarItem[]
  activeHref?: string
}

export default function Sidebar({ title, items, activeHref }: SidebarProps) {
  // TODO: Implement styled sidebar for dashboard pages
  return (
    <aside>
      <h3>{title}</h3>
      <nav>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            style={{ fontWeight: activeHref === item.href ? "bold" : "normal" }}
          >
            {item.icon} {item.label}
            {item.badge && <span>{item.badge}</span>}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
