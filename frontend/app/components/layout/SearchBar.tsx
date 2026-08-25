// ========================
// SEARCH BAR COMPONENT (Placeholder)
// ========================

"use client"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSubmit?: () => void
  placeholder?: string
}

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Cari produk...",
}: SearchBarProps) {
  // TODO: Implement styled search bar with autocomplete dropdown
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit?.() }}>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </form>
  )
}
