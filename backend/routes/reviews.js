const express = require("express");
const { getDb } = require("../config/database");
const { auth } = require("../middleware/auth");

const router = express.Router();

// GET /api/products/:productId/reviews
router.get("/:productId", (req, res) => {
  const db = getDb();
  const reviews = db.prepare(`
    SELECT r.*, u.name as user_name, u.avatar as user_avatar
    FROM reviews r
    LEFT JOIN users u ON r.user_id = u.id
    WHERE r.product_id = ?
    ORDER BY r.created_at DESC
  `).all(req.params.productId);

  const stats = db.prepare(`
    SELECT COUNT(*) as total, AVG(rating) as average
    FROM reviews WHERE product_id = ?
  `).get(req.params.productId);

  res.json({
    success: true,
    data: { reviews, total: stats.total, average: Math.round((stats.average || 0) * 10) / 10 },
  });
});

// POST /api/products/:productId/reviews
router.post("/:productId", auth, (req, res) => {
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: "Rating harus 1-5" });
  }

  const db = getDb();
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(req.params.productId);
  if (!product) {
    return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });
  }

  const existing = db.prepare("SELECT id FROM reviews WHERE product_id = ? AND user_id = ?").get(req.params.productId, req.user.id);
  if (existing) {
    return res.status(400).json({ success: false, message: "Anda sudah memberikan review" });
  }

  db.prepare("INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)").run(req.params.productId, req.user.id, rating, comment || "");

  // Update product rating
  const stats = db.prepare("SELECT COUNT(*) as c, AVG(rating) as avg FROM reviews WHERE product_id = ?").get(req.params.productId);
  db.prepare("UPDATE products SET rating = ?, review_count = ? WHERE id = ?").run(
    Math.round(stats.avg * 10) / 10, stats.c, req.params.productId
  );

  res.status(201).json({ success: true, message: "Review berhasil ditambahkan" });
});

module.exports = router;
