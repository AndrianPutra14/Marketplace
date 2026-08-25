import Link from "next/link"

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        {/* Brand */}
        <div className="footer-brand">
          <h3>Shenz<span>.</span></h3>
          <p>Marketplace terpercaya untuk semua kebutuhan Anda. Belanja mudah, aman, dan nyaman.</p>
          <div className="footer-social">
            <a href="#" aria-label="Instagram">📷</a>
            <a href="#" aria-label="Twitter">🐦</a>
            <a href="#" aria-label="Facebook">📘</a>
            <a href="#" aria-label="YouTube">▶️</a>
          </div>
        </div>

        {/* Belanja */}
        <div className="footer-column">
          <h4>Belanja</h4>
          <Link href="/products">Semua Produk</Link>
          <Link href="/categories">Kategori</Link>
          <Link href="/promo">Promo</Link>
          <Link href="/cart">Keranjang</Link>
        </div>

        {/* Layanan */}
        <div className="footer-column">
          <h4>Layanan</h4>
          <Link href="/faq">FAQ</Link>
          <Link href="/contact">Hubungi Kami</Link>
          <Link href="/about">Tentang Kami</Link>
          <a href="#">Kebijakan Privasi</a>
        </div>

        {/* Seller */}
        <div className="footer-column">
          <h4>Seller</h4>
          <Link href="/seller">Seller Center</Link>
          <a href="#">Cara Berjualan</a>
          <a href="#">Syarat & Ketentuan</a>
          <a href="#">Panduan Seller</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Shenz. All rights reserved.</p>
        <p>Made with ❤️ in Indonesia</p>
      </div>
    </footer>
  )
}
