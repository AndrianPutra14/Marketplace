const express = require("express");
const { getDb } = require("../config/database");
const { auth, sellerOnly } = require("../middleware/auth");

const router = express.Router();
router.use(auth, sellerOnly);

// GET /api/seller/dashboard
router.get("/dashboard", (req, res) => {
  const db = getDb();
  const stats = {
    totalProducts: db.prepare("SELECT COUNT(*) as c FROM products WHERE seller_id = ?").get(req.user.id).c,
    totalOrders: db.prepare("SELECT COUNT(*) as c FROM orders WHERE seller_id = ?").get(req.user.id).c,
    totalRevenue: db.prepare("SELECT COALESCE(SUM(total), 0) as t FROM orders WHERE seller_id = ? AND status != 'cancelled'").get(req.user.id).t,
    pendingOrders: db.prepare("SELECT COUNT(*) as c FROM orders WHERE seller_id = ? AND status = 'pending'").get(req.user.id).c,
  };
  res.json({ success: true, data: stats });
});

// GET /api/seller/products
router.get("/products", (req, res) => {
  const db = getDb();
  const products = db.prepare(`
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.seller_id = ?
    ORDER BY p.created_at DESC
  `).all(req.user.id);
  res.json({ success: true, data: products });
});

// POST /api/seller/products
router.post("/products", (req, res) => {
  const { title, description, price, compare_price, category_id, stock, image } = req.body;

  if (!title || !price) {
    return res.status(400).json({ success: false, message: "Nama dan harga produk wajib diisi" });
  }

  const slug = title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-") + "-" + Date.now().toString(36);
  const db = getDb();

  const result = db.prepare(`
    INSERT INTO products (title, slug, description, price, compare_price, image, category_id, seller_id, stock, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(title, slug, description || "", price, compare_price || 0, image || "📦", category_id || null, req.user.id, stock || 0);

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: "Produk berhasil ditambahkan", data: product });
});

// PUT /api/seller/products/:id
router.put("/products/:id", (req, res) => {
  const db = getDb();
  const product = db.prepare("SELECT * FROM products WHERE id = ? AND seller_id = ?").get(req.params.id, req.user.id);
  if (!product) return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });

  const { title, description, price, compare_price, category_id, stock, image, is_active } = req.body;

  db.prepare(`
    UPDATE products SET
      title = COALESCE(?, title), description = COALESCE(?, description),
      price = COALESCE(?, price), compare_price = COALESCE(?, compare_price),
      category_id = COALESCE(?, category_id), stock = COALESCE(?, stock),
      image = COALESCE(?, image), is_active = COALESCE(?, is_active)
    WHERE id = ?
  `).run(title, description, price, compare_price, category_id, stock, image, is_active, req.params.id);

  const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  res.json({ success: true, message: "Produk diperbarui", data: updated });
});

// DELETE /api/seller/products/:id
router.delete("/products/:id", (req, res) => {
  const db = getDb();
  const result = db.prepare("DELETE FROM products WHERE id = ? AND seller_id = ?").run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });
  res.json({ success: true, message: "Produk dihapus" });
});

// GET /api/seller/orders
router.get("/orders", (req, res) => {
  const { status } = req.query;
  const db = getDb();

  let sql = `SELECT o.*, u.name as buyer_name, u.email as buyer_email
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    WHERE o.seller_id = ?`;
  let params = [req.user.id];

  if (status && status !== "all") {
    sql += " AND o.status = ?";
    params.push(status);
  }
  sql += " ORDER BY o.created_at DESC";

  const orders = db.prepare(sql).all(...params);
  const getItems = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
  const ordersWithItems = orders.map(o => ({ ...o, items: getItems.all(o.id) }));

  res.json({ success: true, data: ordersWithItems });
});

// PUT /api/seller/orders/:id/status
router.put("/orders/:id/status", (req, res) => {
  const { status } = req.body;
  const validStatuses = ["confirmed", "processing", "shipped", "delivered"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: "Status tidak valid" });
  }

  const db = getDb();
  const order = db.prepare("SELECT * FROM orders WHERE id = ? AND seller_id = ?").get(req.params.id, req.user.id);
  if (!order) return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });

  db.prepare("UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(status, order.id);
  
  let paymentStatus = order.payment_status;
  if (status === "confirmed") paymentStatus = "paid";
  if (paymentStatus !== order.payment_status) {
    db.prepare("UPDATE orders SET payment_status = ? WHERE id = ?").run(paymentStatus, order.id);
  }

  res.json({ success: true, message: `Status diubah ke ${status}` });
});

module.exports = router;
