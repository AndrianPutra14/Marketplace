const express = require("express");
const { getDb } = require("../config/database");
const { auth } = require("../middleware/auth");

const router = express.Router();

// POST /api/orders — create order(s) from cart, grouped by seller
router.post("/", auth, (req, res) => {
  const { shipping_name, shipping_phone, shipping_address, shipping_city, payment_method = "midtrans", notes = "" } = req.body;

  if (!shipping_name || !shipping_phone || !shipping_address || !shipping_city) {
    return res.status(400).json({ success: false, message: "Data pengiriman wajib diisi lengkap" });
  }

  const db = getDb();
  const cartItems = db.prepare(`
    SELECT ci.*, p.title, p.price, p.image, p.stock, p.seller_id
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.user_id = ?
  `).all(req.user.id);

  if (cartItems.length === 0) {
    return res.status(400).json({ success: false, message: "Keranjang kosong" });
  }

  // Check stock
  for (const item of cartItems) {
    if (item.quantity > item.stock) {
      return res.status(400).json({ success: false, message: `Stok ${item.title} tidak mencukupi` });
    }
  }

  // Group items by seller_id
  const groupedBySeller = {};
  for (const item of cartItems) {
    const sid = item.seller_id;
    if (!groupedBySeller[sid]) groupedBySeller[sid] = [];
    groupedBySeller[sid].push(item);
  }

  const createOrders = db.transaction(() => {
    const createdOrders = [];

    for (const [sellerId, items] of Object.entries(groupedBySeller)) {
      const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const shippingCost = subtotal > 100000 ? 0 : 15000;
      const total = subtotal + shippingCost;
      const orderNumber = "ORD-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();

      const orderResult = db.prepare(`
        INSERT INTO orders (order_number, user_id, seller_id, status, payment_status, payment_method, shipping_name, shipping_phone, shipping_address, shipping_city, shipping_cost, subtotal, total, notes)
        VALUES (?, ?, ?, 'pending', 'unpaid', ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(orderNumber, req.user.id, Number(sellerId), payment_method, shipping_name, shipping_phone, shipping_address, shipping_city, shippingCost, subtotal, total, notes);

      const orderId = orderResult.lastInsertRowid;

      const insertItem = db.prepare("INSERT INTO order_items (order_id, product_id, product_title, product_image, quantity, price, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?)");
      const updateStock = db.prepare("UPDATE products SET stock = stock - ?, sold = sold + ? WHERE id = ?");

      for (const item of items) {
        insertItem.run(orderId, item.product_id, item.title, item.image, item.quantity, item.price, item.price * item.quantity);
        updateStock.run(item.quantity, item.quantity, item.product_id);
      }

      createdOrders.push({ id: orderId, order_number: orderNumber, total, seller_id: Number(sellerId) });
    }

    // Clear cart
    db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(req.user.id);

    return createdOrders;
  });

  const orders = createOrders();

  // Calculate grand total across all orders
  const grandTotal = orders.reduce((sum, o) => sum + o.total, 0);

  res.status(201).json({
    success: true,
    message: `${orders.length} pesanan berhasil dibuat`,
    data: {
      orders,
      grandTotal,
      // For backward compatibility, also return first order info
      id: orders[0].id,
      order_number: orders.map(o => o.order_number).join(", "),
      total: grandTotal,
    },
  });
});

// GET /api/orders — list user's orders
router.get("/", auth, (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const db = getDb();

  let where = ["o.user_id = ?"];
  let params = [req.user.id];

  if (status && status !== "all") {
    where.push("o.status = ?");
    params.push(status);
  }

  const offset = (Number(page) - 1) * Number(limit);
  const total = db.prepare(`SELECT COUNT(*) as c FROM orders o WHERE ${where.join(" AND ")}`).get(...params).c;

  const orders = db.prepare(`
    SELECT o.*, u.name as seller_name, u.store_name
    FROM orders o
    LEFT JOIN users u ON o.seller_id = u.id
    WHERE ${where.join(" AND ")}
    ORDER BY o.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, Number(limit), offset);

  // Get items for each order
  const getItems = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
  const ordersWithItems = orders.map(order => ({
    ...order,
    items: getItems.all(order.id),
  }));

  res.json({
    success: true,
    data: ordersWithItems,
    meta: { currentPage: Number(page), totalPages: Math.ceil(total / Number(limit)), totalItems: total },
  });
});

// GET /api/orders/:id
router.get("/:id", auth, (req, res) => {
  const db = getDb();
  const order = db.prepare(`
    SELECT o.*, u.name as seller_name, u.store_name
    FROM orders o
    LEFT JOIN users u ON o.seller_id = u.id
    WHERE o.id = ? AND o.user_id = ?
  `).get(req.params.id, req.user.id);

  if (!order) {
    return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
  }

  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);

  res.json({ success: true, data: { ...order, items } });
});

// PUT /api/orders/:id/cancel
router.put("/:id/cancel", auth, (req, res) => {
  const db = getDb();
  const order = db.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);

  if (!order) {
    return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
  }
  if (order.status !== "pending") {
    return res.status(400).json({ success: false, message: "Pesanan tidak bisa dibatalkan" });
  }

  db.prepare("UPDATE orders SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(order.id);

  // Restore stock
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  const restoreStock = db.prepare("UPDATE products SET stock = stock + ?, sold = sold - ? WHERE id = ?");
  items.forEach(i => restoreStock.run(i.quantity, i.quantity, i.product_id));

  res.json({ success: true, message: "Pesanan dibatalkan" });
});

module.exports = router;
