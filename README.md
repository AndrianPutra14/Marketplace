# 🛍️ Shenz Marketplace & Payment Gateway

Platform e-commerce marketplace full-stack modern dengan integrasi **Midtrans Payment Gateway**, sistem **Multi-Seller**, manajemen keranjang & pesanan, serta antarmuka UI/UX yang responsif dan elegan.

![Tech Stack](https://img.shields.io/badge/Tech%20Stack-Next.js%20%7C%20Express%20%7C%20SQLite%20%7C%20Midtrans-blue)
![Node Version](https://img.shields.io/badge/Node.js-v18%2B-brightgreen)
![License](https://img.shields.io/badge/License-MIT-orange)

---

## 📌 Daftar Isi
- [Tentang Proyek](#-tentang-proyek)
- [Fitur Utama](#-fitur-utama)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Struktur Direktori](#-struktur-direktori)
- [Persyaratan Sistem](#-persyaratan-sistem)
- [Cara Instalasi & Jalankan](#-cara-instalasi--jalankan)
  - [1. Clone Repository](#1-clone-repository)
  - [2. Setup Backend](#2-setup-backend)
  - [3. Setup Frontend](#3-setup-frontend)
- [Akun Demo Ready-to-Use](#-akun-demo-ready-to-use)
- [Konfigurasi Midtrans Payment Gateway](#-konfigurasi-midtrans-payment-gateway)
- [Ringkasan Endpoint API Backend](#-ringkasan-endpoint-api-backend)
- [Lisensi](#-lisensi)

---

## 📖 Tentang Proyek

**Shenz Marketplace & Payment Gateway** adalah aplikasi web e-commerce lengkap yang memungkinkan transaksi jual beli online secara real-time. Aplikasi ini dilengkapi backend berbasis Express.js dan SQLite yang siap pakai (termasuk auto-seed data produk dan pengguna demo), serta frontend yang responsif berbasis Next.js App Router.

Integrasi payment gateway **Midtrans** memungkinkan pengguna membayar pesanan melalui berbagai metode pembayaran populer di Indonesia seperti Virtual Account Bank (BCA, Mandiri, BNI, BRI, Permata), QRIS (GoPay, ShopeePay, LinkAja), Kartu Kredit/Debit, hingga gerai ritel (Indomaret/Alfamart).

---

## ✨ Fitur Utama

### 🛒 Pembeli (Buyer)
- **Katalog & Pencarian Produk**: Cari produk berdasarkan kata kunci, filter kategori, rentang harga, serta pengurutan (harga, rating, popularitas).
- **Detail Produk & Ulasan**: Halaman produk interaktif dengan galeri foto, deskripsi, stok, serta rating & ulasan dari pembeli lain.
- **Keranjang Belanja (Cart)**: Tambah, ubah jumlah, hapus item, dan checkout otomatis terkalkulasi.
- **Wishlist**: Simpan produk favorit untuk dibeli nanti.
- **Proses Checkout & Midtrans Snap**: Pembayaran mudah langsung melalui pop-up Midtrans Snap yang mendukung berbagai metode pembayaran online.
- **Manajemen Pesanan & Riwayat**: Lacak status pesanan secara real-time (Pending, Unpaid, Paid, Shipped, Delivered, Cancelled).

### 🏪 Penjual (Seller / Toko)
- **Dashboard Penjual**: Statistik penjualan, total pesanan, ringkasan pendapatan.
- **Manajemen Produk**: Tambah produk baru, edit detail produk, atur harga, stok, dan hapus produk.
- **Manajemen Pesanan Toko**: Kelola pesanan yang masuk khusus untuk toko penjual, ubah status pengiriman.

### 💳 Payment Gateway & Backend Integration
- **Midtrans Snap API**: Pembuatan Snap Token transaksi gabungan/per pesanan secara dinamis.
- **Midtrans Webhook & Auto-Sync**: Penanganan notifikasi pembayaran otomatis dari Midtrans (`/api/payment/notification`) serta verifikasi konfirmasi langsung (`/api/payment/confirm`).
- **Restorasi Stok Otomatis**: Jika transaksi gagal, dibatalkan, atau kadaluarsa, stok produk dikembalikan secara otomatis.
- **Auto Database Initialization & Seeding**: Database SQLite diinisialisasi dan diisi dengan data dummy (pengguna, kategori, produk, ulasan) secara otomatis saat pertama kali backend dijalankan.

---

## 🛠️ Teknologi yang Digunakan

### **Backend**
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite (via `better-sqlite3`)
- **Autentikasi**: JSON Web Token (JWT) & `bcryptjs`
- **File Upload**: Multer
- **Payment Gateway**: Midtrans Client SDK (`midtrans-client`)

### **Frontend**
- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19, Tailwind CSS v4
- **Language**: TypeScript
- **State Management**: React Context API (`AuthContext`, `CartContext`, `WishlistContext`)

---

## 📁 Struktur Direktori

```
Marketplace/
├── backend/                  # Server Node.js / Express API
│   ├── config/               # Konfigurasi Database (SQLite) & Midtrans SDK
│   │   ├── database.js
│   │   └── midtrans.js
│   ├── middleware/           # Middleware Auth (JWT) & Error Handler
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── routes/               # Handler Endpoint API
│   │   ├── auth.js           # Register, Login, Profile
│   │   ├── cart.js           # Manajemen Keranjang
│   │   ├── categories.js     # Kategori Produk
│   │   ├── orders.js         # Pesanan & Detail Pesanan
│   │   ├── payment.js        # Midtrans Token, Notification & Status
│   │   ├── products.js       # CRUD & Search Produk
│   │   ├── reviews.js        # Rating & Ulasan
│   │   ├── seller.js         # Seller Dashboard & Produk Toko
│   │   └── users.js          # Pengaturan User
│   ├── uploads/              # Storage foto produk & avatar upload
│   ├── package.json
│   └── server.js             # Entry Point Server Backend
│
├── frontend/                 # Aplikasi Web Next.js (App Router)
│   ├── app/                  # Route Pages, Layouts, & Components
│   │   ├── auth/             # Login & Register Pages
│   │   ├── cart/             # Halaman Keranjang Belanja
│   │   ├── checkout/         # Halaman Checkout & Success Midtrans
│   │   ├── components/       # Component UI (Navbar, Footer, ProductCard, Modal, dll)
│   │   ├── context/          # Context Providers (Auth, Cart, Wishlist)
│   │   ├── dashboard/        # Dashboard User / Buyer
│   │   ├── products/         # Listing & Detail Produk
│   │   ├── seller/           # Dashboard & Kelola Produk Seller
│   │   ├── globals.css       # Tailwind & Global Styles
│   │   └── layout.tsx        # Root Layout
│   ├── public/               # Asset statis frontend
│   ├── next.config.ts
│   └── package.json
│
├── .gitignore                # File Aturan Git Ignore
└── README.md                 # Dokumentasi Resmi Proyek
```

---

## ⚙️ Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan komputer Anda telah terinstal:
- **Node.js**: versi v18.0.0 atau yang lebih baru
- **npm**: versi v8.0.0 atau yang lebih baru (otomatis terinstal bersama Node.js)
- **Git**

---

## 🚀 Cara Instalasi & Jalankan

### 1. Clone Repository
```bash
git clone https://github.com/AndrianPutra14/Marketplace.git
cd Marketplace
```

---

### 2. Setup Backend

1. Buka terminal baru dan masuk ke folder `backend`:
   ```bash
   cd backend
   ```

2. Instal dependensi Node.js:
   ```bash
   npm install
   ```

3. (Opsional) Atur Environment Variables untuk Midtrans:
   Buat file `.env` di dalam folder `backend` jika ingin menggunakan Server/Client Key Midtrans Anda sendiri:
   ```env
   PORT=5000
   JWT_SECRET=your_jwt_secret_key_here
   MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxx
   MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxx
   ```

4. Jalankan Server Backend dalam mode development:
   ```bash
   npm run dev
   ```
   *Server backend akan berjalan di `http://localhost:5000`.*
   *Database SQLite (`database.db`) akan dibuat dan diisi data awal secara otomatis.*

---

### 3. Setup Frontend

1. Buka terminal baru (lainnya) dan masuk ke folder `frontend`:
   ```bash
   cd frontend
   ```

2. Instal dependensi Node.js:
   ```bash
   npm install
   ```

3. Jalankan aplikasi Next.js:
   ```bash
   npm run dev
   ```
   *Aplikasi Frontend akan berjalan di `http://localhost:3000`.*

---

## 🔑 Akun Demo Ready-to-Use

Aplikasi ini dilengkapi dengan akun demo bawaan yang langsung dapat digunakan untuk pengujian tanpa perlu mendaftar terlebih dahulu:

| Peran (Role) | Email | Password | Deskripsi / Akses |
|---|---|---|---|
| **Pembeli (Buyer)** | `buyer@demo.com` | `password123` | Belanja, tambah keranjang, checkout & bayar via Midtrans |
| **Penjual (Seller)** | `seller@demo.com` | `password123` | Mengelola Toko `ElektroShop`, tambah/edit produk, kelola pesanan masuk |
| **Penjual Fashion** | `fashion@demo.com` | `password123` | Mengelola Toko `FashionHub` |

---

## 💳 Konfigurasi Midtrans Payment Gateway

Untuk menghubungkan transaksi dengan akun Sandbox Midtrans Anda:

1. Mendaftar / Login ke [Dashboard Midtrans Sandbox](https://dashboard.sandbox.midtrans.com/).
2. Masuk ke menu **Pengaturan (Settings)** ➔ **Access Keys**.
3. Salin **Client Key** dan **Server Key** Sandbox Anda. *(Key Sandbox selalu diawali dengan `SB-`)*.
4. Masukkan ke dalam file `.env` backend atau ubah secara langsung di file `backend/config/midtrans.js`:
   ```javascript
   const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || "SB-Mid-server-xxx";
   const MIDTRANS_CLIENT_KEY = process.env.MIDTRANS_CLIENT_KEY || "SB-Mid-client-xxx";
   ```
5. Untuk pengujian pembayaran di environment lokal (tanpa domain publik/ngrok), sistem dilengkapi dengan tombol verifikasi instan `/api/payment/confirm` yang langsung membaca status transaksi dari API Midtrans.

---

## 📑 Ringkasan Endpoint API Backend

| Method | Endpoint | Deskripsi | Hak Akses |
|---|---|---|---|
| `POST` | `/api/auth/register` | Mendaftar akun baru | Publik |
| `POST` | `/api/auth/login` | Login user & dapatkan token JWT | Publik |
| `GET` | `/api/auth/me` | Dapatkan info user yang sedang login | Auth |
| `GET` | `/api/products` | Ambil semua produk (pencarian, filter, pagination) | Publik |
| `GET` | `/api/products/:slug` | Detail produk berdasarkan slug | Publik |
| `GET` | `/api/categories` | Daftar semua kategori produk | Publik |
| `GET` | `/api/cart` | Dapatkan isi keranjang pembeli | Auth |
| `POST` | `/api/cart` | Tambah produk ke keranjang | Auth |
| `POST` | `/api/orders` | Buat pesanan baru dari keranjang | Auth |
| `POST` | `/api/payment/create-transaction` | Buat Midtrans Snap Token untuk pesanan | Auth |
| `POST` | `/api/payment/notification` | Webhook handler notifikasi pembayaran Midtrans | Publik (Midtrans) |
| `POST` | `/api/payment/confirm` | Verifikasi status pembayaran dari Midtrans | Auth |
| `GET` | `/api/seller/dashboard` | Metric & statistik penjualan toko | Seller |
| `POST` | `/api/seller/products` | Tambah produk baru toko | Seller |

---

## 📄 Lisensi

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">Made with ❤️ for Marketplace & Payment Gateway Integration Project</p>