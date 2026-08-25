export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "calc(100vh - 64px)" }}>
      <div style={{ width: "100%", maxWidth: 420, margin: "0 auto" }}>
        {children}
      </div>
    </div>
  )
}
