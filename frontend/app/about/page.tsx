import Link from "next/link"

const VALUES = [
  {
    icon: "🎯",
    title: "Misi Kami",
    desc: "Menyediakan platform belanja online yang aman, nyaman, dan terpercaya bagi seluruh masyarakat Indonesia."
  },
  {
    icon: "💡",
    title: "Inovasi",
    desc: "Terus berinovasi dalam teknologi untuk memberikan pengalaman belanja yang semakin mudah dan menyenangkan."
  },
  {
    icon: "🤝",
    title: "Kepercayaan",
    desc: "Membangun ekosistem marketplace yang transparan dan adil bagi pembeli maupun penjual."
  },
]

const TEAM_STATS = [
  { number: "2024", label: "Tahun Berdiri" },
  { number: "50+", label: "Tim Profesional" },
  { number: "100K+", label: "Pengguna Aktif" },
  { number: "4.8★", label: "Rating Pengguna" },
]

export default function About() {
  return (
    <div>
      {/* Hero */}
      <div className="about-hero">
        <h1>Tentang Shenz.</h1>
        <p>
          Kami percaya belanja online harus mudah, aman, dan menyenangkan untuk semua orang.
        </p>
      </div>

      {/* Stats */}
      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="features-grid">
          {TEAM_STATS.map((stat, i) => (
            <div key={i} className="feature-card">
              <h3 style={{ color: 'var(--primary-700)', fontSize: '1.8rem', marginBottom: 4 }}>{stat.number}</h3>
              <p>{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="section">
        <div className="section-header">
          <h2>Nilai-Nilai Kami</h2>
          <p>Prinsip yang melandasi setiap langkah kami</p>
        </div>
        <div className="about-values">
          {VALUES.map((v, i) => (
            <div key={i} className="about-value-card">
              <span className="icon">{v.icon}</span>
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="cta-banner">
          <h2>Bergabung Bersama Kami</h2>
          <p>Jadilah bagian dari komunitas Shenz. dan nikmati pengalaman belanja terbaik.</p>
          <Link href="/auth/register">
            <button className="btn btn-accent btn-lg">Daftar Sekarang</button>
          </Link>
        </div>
      </section>
    </div>
  )
}