import Navbar from "./components/navbar"
import Footer from "./components/layout/Footer"
import { Providers } from "./context/Providers"
import "./globals.css"

export const metadata = {
  title: "Shenz. - Marketplace Terpercaya",
  description: "Tempat belanja online terpercaya untuk semua kebutuhan Anda. Temukan produk berkualitas dengan harga terbaik.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <Providers>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}