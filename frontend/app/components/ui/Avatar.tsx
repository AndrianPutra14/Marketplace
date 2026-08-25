// ========================
// AVATAR COMPONENT (Placeholder)
// ========================

interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  size?: "sm" | "md" | "lg" | "xl"
}

export default function Avatar({ src, alt, name, size = "md" }: AvatarProps) {
  // TODO: Implement styled avatar with fallback initials
  if (src) {
    return <img src={src} alt={alt || name || "avatar"} />
  }
  const initials = name
    ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?"
  return <div>{initials}</div>
}
