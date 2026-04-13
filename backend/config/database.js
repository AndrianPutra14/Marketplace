const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "database.db");

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initTables();
    seedIfEmpty();
  }
  return db;
}

function initTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'buyer' CHECK(role IN ('buyer', 'seller', 'admin')),
      avatar TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      store_name TEXT DEFAULT '',
      store_description TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      image TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      price REAL NOT NULL,
      compare_price REAL DEFAULT 0,
      image TEXT DEFAULT '',
      category_id INTEGER,
      seller_id INTEGER,
      stock INTEGER DEFAULT 0,
      sold INTEGER DEFAULT 0,
      rating REAL DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      is_featured INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (seller_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL,
      seller_id INTEGER,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','confirmed','processing','shipped','delivered','cancelled')),
      payment_status TEXT DEFAULT 'unpaid' CHECK(payment_status IN ('unpaid','paid','refunded','failed')),
      payment_method TEXT DEFAULT '',
      midtrans_token TEXT DEFAULT '',
      midtrans_transaction_id TEXT DEFAULT '',
      shipping_name TEXT DEFAULT '',
      shipping_phone TEXT DEFAULT '',
      shipping_address TEXT DEFAULT '',
      shipping_city TEXT DEFAULT '',
      shipping_cost REAL DEFAULT 0,
      subtotal REAL DEFAULT 0,
      discount REAL DEFAULT 0,
      total REAL DEFAULT 0,
      notes TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (seller_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_title TEXT NOT NULL,
      product_image TEXT DEFAULT '',
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(product_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id)
    );
  `);

  // Migrations for existing databases
  try { db.exec("ALTER TABLE orders ADD COLUMN midtrans_token TEXT DEFAULT ''"); } catch {}
  try { db.exec("ALTER TABLE orders ADD COLUMN midtrans_transaction_id TEXT DEFAULT ''"); } catch {}
}

function seedIfEmpty() {
  const count = db.prepare("SELECT COUNT(*) as c FROM users").get();
  if (count.c > 0) return;

  console.log("🌱 Seeding database...");

  // --- Users ---
  const buyerHash = bcrypt.hashSync("password123", 10);
  const sellerHash = bcrypt.hashSync("password123", 10);

  db.prepare(`INSERT INTO users (name, email, password_hash, role, store_name, store_description) VALUES (?, ?, ?, ?, ?, ?)`)
    .run("Pembeli Demo", "buyer@demo.com", buyerHash, "buyer", "", "");
  db.prepare(`INSERT INTO users (name, email, password_hash, role, store_name, store_description) VALUES (?, ?, ?, ?, ?, ?)`)
    .run("Toko Elektronik", "seller@demo.com", sellerHash, "seller", "ElektroShop", "Toko elektronik terlengkap");
  db.prepare(`INSERT INTO users (name, email, password_hash, role, store_name, store_description) VALUES (?, ?, ?, ?, ?, ?)`)
    .run("Fashion Store", "fashion@demo.com", sellerHash, "seller", "FashionHub", "Fashion terkini untuk semua");

  // --- Categories ---
  const cats = [
    ["Elektronik", "elektronik", "Gadget, laptop, dan perangkat elektronik", "📱"],
    ["Fashion Pria", "fashion-pria", "Pakaian dan aksesoris pria", "👔"],
    ["Fashion Wanita", "fashion-wanita", "Pakaian dan aksesoris wanita", "👗"],
    ["Rumah Tangga", "rumah-tangga", "Peralatan dan dekorasi rumah", "🏠"],
    ["Kecantikan", "kecantikan", "Skincare, makeup, dan perawatan", "💄"],
    ["Olahraga", "olahraga", "Perlengkapan olahraga dan outdoor", "⚽"],
  ];
  const insertCat = db.prepare("INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)");
  cats.forEach(c => insertCat.run(...c));

  // --- Products ---
  const products = [
    ["Wireless Bluetooth Headphones Pro", "wireless-bluetooth-headphones-pro", "Headphone bluetooth premium dengan noise cancelling, battery 30 jam, audio Hi-Res.", 450000, 599000, "🎧", 1, 2, 50, 234, 4.5, 89, 1],
    ["Smart Watch Ultra X200", "smart-watch-ultra-x200", "Smartwatch dengan layar AMOLED, GPS, heart rate monitor, water resistant 50m.", 1250000, 1599000, "⌚", 1, 2, 30, 156, 4.8, 67, 1],
    ["Laptop Gaming RTX 4060", "laptop-gaming-rtx-4060", "Laptop gaming 15.6 inch FHD 144Hz, i7-13700H, RTX 4060, 16GB RAM, 512GB SSD.", 15500000, 17999000, "💻", 1, 2, 15, 45, 4.7, 34, 1],
    ["TWS Earbuds Active NC", "tws-earbuds-active-nc", "True wireless earbuds dengan active noise cancelling, transparency mode, IPX4.", 350000, 499000, "🎵", 1, 2, 100, 567, 4.4, 201, 0],
    ["Power Bank 20000mAh PD", "power-bank-20000mah-pd", "Power bank fast charging 65W PD, 20000mAh, slim design, LED display.", 299000, 399000, "🔋", 1, 2, 80, 890, 4.6, 312, 0],
    ["Kemeja Slim Fit Premium", "kemeja-slim-fit-premium", "Kemeja pria slim fit bahan katun premium, tersedia berbagai warna.", 189000, 259000, "👔", 2, 3, 200, 1234, 4.3, 456, 0],
    ["Jaket Bomber Casual", "jaket-bomber-casual", "Jaket bomber pria casual, bahan parasut waterproof, ringan dan nyaman.", 275000, 350000, "🧥", 2, 3, 150, 678, 4.5, 234, 1],
    ["Celana Chino Slim", "celana-chino-slim", "Celana chino pria slim fit, bahan stretch comfortable, formal & casual.", 165000, 220000, "👖", 2, 3, 180, 890, 4.4, 345, 0],
    ["Dress Elegant Floral", "dress-elegant-floral", "Dress wanita elegant dengan motif floral, bahan chiffon premium.", 245000, 320000, "👗", 3, 3, 120, 456, 4.6, 178, 1],
    ["Tas Selempang Wanita", "tas-selempang-wanita", "Tas selempang wanita kulit sintetis premium, multi compartment.", 185000, 250000, "👜", 3, 3, 90, 567, 4.5, 234, 0],
    ["Blouse Casual Katun", "blouse-casual-katun", "Blouse wanita casual bahan katun adem, cocok untuk sehari-hari.", 125000, 175000, "👚", 3, 3, 250, 789, 4.3, 289, 0],
    ["Vacuum Cleaner Portable", "vacuum-cleaner-portable", "Vacuum cleaner cordless portable, 15000Pa suction, 2-in-1 design.", 650000, 899000, "🧹", 4, 2, 40, 123, 4.7, 56, 1],
    ["Set Panci Anti Lengket", "set-panci-anti-lengket", "Set panci 5pcs anti lengket granite coating, cocok untuk semua kompor.", 425000, 599000, "🍳", 4, 2, 60, 234, 4.4, 89, 0],
    ["Lampu LED Smart RGB", "lampu-led-smart-rgb", "Lampu LED smart 12W RGB, kontrol via app, voice control compatible.", 89000, 129000, "💡", 4, 2, 300, 1567, 4.5, 567, 0],
    ["Serum Vitamin C 20%", "serum-vitamin-c-20", "Serum wajah vitamin C 20% + hyaluronic acid, mencerahkan dan melembapkan.", 95000, 150000, "✨", 5, 3, 500, 2345, 4.8, 890, 1],
    ["Sunscreen SPF 50 PA++++", "sunscreen-spf-50", "Sunscreen wajah SPF 50 PA++++ waterproof, tidak lengket, cocok untuk daily.", 75000, 110000, "☀️", 5, 3, 400, 3456, 4.7, 1234, 0],
    ["Moisturizer Hydrating Gel", "moisturizer-hydrating-gel", "Moisturizer gel ringan, cepat menyerap, melembapkan 24 jam.", 120000, 165000, "💧", 5, 3, 350, 1890, 4.6, 678, 0],
    ["Sepatu Running Ultra Boost", "sepatu-running-ultra-boost", "Sepatu running dengan teknologi boost, ringan dan responsive.", 890000, 1200000, "👟", 6, 3, 70, 345, 4.8, 123, 1],
    ["Matras Yoga Premium 8mm", "matras-yoga-premium-8mm", "Matras yoga anti slip 8mm, bahan TPE eco-friendly, include tas.", 185000, 250000, "🧘", 6, 3, 100, 234, 4.5, 89, 0],
    ["Dumbbell Set 20kg", "dumbbell-set-20kg", "Set dumbbell adjustable 20kg, bahan cast iron, grip nyaman.", 450000, 599000, "🏋️", 6, 3, 45, 167, 4.6, 67, 0],
  ];

  const insertProd = db.prepare(`
    INSERT INTO products (title, slug, description, price, compare_price, image, category_id, seller_id, stock, sold, rating, review_count, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  products.forEach(p => insertProd.run(...p));

  // --- Reviews (product_id, user_id, rating, comment) ---
  const reviews = [
    [1, 1, 5, "Kualitas suara sangat bagus! Noise cancelling-nya mantap."],
    [2, 1, 5, "Fitur lengkap, desain premium. Sangat recommended!"],
    [3, 1, 4, "Performance gaming smooth, build quality solid."],
    [9, 1, 5, "Bahannya bagus, motifnya cantik. Suka banget!"],
    [15, 1, 5, "Kulit jadi glowing setelah pakai 2 minggu!"],
    [18, 1, 5, "Empuk dan ringan, sangat nyaman untuk lari."],
    [1, 2, 4, "Worth the price, battery tahan lama."],
  ];
  const insertReview = db.prepare("INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)");
  reviews.forEach(r => insertReview.run(...r));

  console.log("✅ Seed complete: 3 users, 6 categories, 20 products, 7 reviews");
}

module.exports = { getDb };
