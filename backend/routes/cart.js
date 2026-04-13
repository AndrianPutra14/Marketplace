const express = require("express");
const { getDb } = require("../config/database");
const { auth } = require("../middleware/auth");

const router = express.Router();

// GET /api/cart
router.get("/", auth, (req, res) => {
  const db = getDb();
  const items = db.prepare(`
    SELECT ci.id, ci.quantity, ci.product_id,
           p.title, p.price, p.image, p.stock, p.slug,
           (ci.quantity * p.price) as subtotal
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.user_id = ?
    ORDER BY ci.created_at DESC
  `).all(req.user.id);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.subtotal, 0);

  res.json({
    success: true,
    data: {
      items,
      totalItems,
      totalPrice,
      shippingCost: totalPrice > 100000 ? 0 : 15000,
      grandTotal: totalPrice + (totalPrice > 100000 ? 0 : 15000),
    },
  });
});

// POST /api/cart
router.post("/", auth, (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  if (!product_id) {
    return res.status(400).json({ success: false, message: "product_id wajib" });
  }

  const db = getDb();
  const product = db.prepare("SELECT id, stock FROM products WHERE id = ? AND is_active = 1").get(product_id);
  if (!product) {
    return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });
  }

  const existing = db.prepare("SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?").get(req.user.id, product_id);

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (newQty > product.stock) {
      return res.status(400).json({ success: false, message: "Stok tidak mencukupi" });
    }
    db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(newQty, existing.id);
  } else {
    if (quantity > product.stock) {
      return res.status(400).json({ success: false, message: "Stok tidak mencukupi" });
    }
    db.prepare("INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)").run(req.user.id, product_id, quantity);
  }

  res.status(201).json({ success: true, message: "Ditambahkan ke keranjang" });
});

// PUT /api/cart/:id
router.put("/:id", auth, (req, res) => {
  const { quantity } = req.body;
  const db = getDb();

  const item = db.prepare("SELECT ci.*, p.stock FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.id = ? AND ci.user_id = ?").get(req.params.id, req.user.id);
  if (!item) {
    return res.status(404).json({ success: false, message: "Item tidak ditemukan" });
  }

  if (quantity <= 0) {
    db.prepare("DELETE FROM cart_items WHERE id = ?").run(req.params.id);
    return res.json({ success: true, message: "Item dihapus dari keranjang" });
  }

  if (quantity > item.stock) {
    return res.status(400).json({ success: false, message: "Stok tidak mencukupi" });
  }

  db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(quantity, req.params.id);
  res.json({ success: true, message: "Quantity diperbarui" });
});

// DELETE /api/cart/:id
router.delete("/:id", auth, (req, res) => {
  const db = getDb();
  const result = db.prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);

  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: "Item tidak ditemukan" });
  }

  res.json({ success: true, message: "Item dihapus" });
});

// DELETE /api/cart (clear all)
router.delete("/", auth, (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(req.user.id);
  res.json({ success: true, message: "Keranjang dikosongkan" });
});

module.exports = router;
