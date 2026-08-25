const express = require("express");
const { getDb } = require("../config/database");
const { auth } = require("../middleware/auth");
const { snap, coreApi, MIDTRANS_CLIENT_KEY } = require("../config/midtrans");

const router = express.Router();

// GET /api/payment/client-key — Return Midtrans client key to frontend
router.get("/client-key", (req, res) => {
  res.json({ success: true, data: { clientKey: MIDTRANS_CLIENT_KEY } });
});

// POST /api/payment/create-transaction — Create Snap token for an order (or multiple orders)
router.post("/create-transaction", auth, (req, res) => {
  const { order_ids } = req.body; // Array of order IDs from checkout

  if (!order_ids || !Array.isArray(order_ids) || order_ids.length === 0) {
    return res.status(400).json({ success: false, message: "order_ids wajib diisi" });
  }

  const db = getDb();

  // Get all orders
  const orders = order_ids.map(id => {
    const order = db.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").get(id, req.user.id);
    if (!order) return null;
    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
    return { ...order, items };
  }).filter(Boolean);

  if (orders.length === 0) {
    return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
  }

  // Check all orders are still pending/unpaid
  for (const order of orders) {
    if (order.payment_status === "paid") {
      return res.status(400).json({ success: false, message: `Pesanan ${order.order_number} sudah dibayar` });
    }
  }

  // Create a combined order ID for Midtrans
  const grandTotal = orders.reduce((sum, o) => sum + o.total, 0);
  const transactionId = "TXN-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase();

  // Build item_details for Midtrans
  const itemDetails = [];
  for (const order of orders) {
    for (const item of order.items) {
      itemDetails.push({
        id: `${order.order_number}-${item.product_id}`,
        price: Math.round(item.price),
        quantity: item.quantity,
        name: item.product_title.substring(0, 50),
      });
    }
    // Add shipping cost as line item if > 0
    if (order.shipping_cost > 0) {
      itemDetails.push({
        id: `${order.order_number}-shipping`,
        price: Math.round(order.shipping_cost),
        quantity: 1,
        name: `Ongkir (${order.order_number})`,
      });
    }
  }

  // Get user info
  const user = db.prepare("SELECT name, email, phone FROM users WHERE id = ?").get(req.user.id);

  const parameter = {
    transaction_details: {
      order_id: transactionId,
      gross_amount: Math.round(grandTotal),
    },
    item_details: itemDetails,
    customer_details: {
      first_name: user.name,
      email: user.email,
      phone: user.phone || "",
      shipping_address: {
        first_name: orders[0].shipping_name,
        phone: orders[0].shipping_phone,
        address: orders[0].shipping_address,
        city: orders[0].shipping_city,
        country_code: "IDN",
      },
    },
    callbacks: {
      finish: `http://localhost:3000/checkout/success?transaction_id=${transactionId}`,
    },
  };

  console.log(`[Midtrans] Creating transaction ${transactionId}, amount: ${Math.round(grandTotal)}`);
  console.log(`[Midtrans] Items:`, JSON.stringify(itemDetails));

  snap.createTransaction(parameter)
    .then((transaction) => {
      console.log(`[Midtrans] ✅ Snap token created: ${transaction.token}`);
      console.log(`[Midtrans] Redirect URL: ${transaction.redirect_url}`);

      // Save transaction token to each order
      const updateOrder = db.prepare("UPDATE orders SET midtrans_token = ?, midtrans_transaction_id = ? WHERE id = ?");
      for (const order of orders) {
        updateOrder.run(transaction.token, transactionId, order.id);
      }

      res.json({
        success: true,
        data: {
          token: transaction.token,
          redirect_url: transaction.redirect_url,
          transaction_id: transactionId,
        },
      });
    })
    .catch((err) => {
      console.error("[Midtrans] ❌ Create transaction error:", err.message);
      if (err.ApiResponse) {
        console.error("[Midtrans] API Response:", JSON.stringify(err.ApiResponse));
      }
      res.status(500).json({ success: false, message: "Gagal membuat transaksi pembayaran" });
    });
});

// POST /api/payment/notification — Midtrans webhook notification handler
router.post("/notification", (req, res) => {
  const notificationJson = req.body;

  coreApi.transaction.notification(notificationJson)
    .then((statusResponse) => {
      const orderId = statusResponse.order_id; // This is our transactionId
      const transactionStatus = statusResponse.transaction_status;
      const fraudStatus = statusResponse.fraud_status;

      console.log(`[Midtrans] Transaction ${orderId}: status=${transactionStatus}, fraud=${fraudStatus}`);

      const db = getDb();

      // Find all orders with this transaction ID
      const orders = db.prepare("SELECT id FROM orders WHERE midtrans_transaction_id = ?").all(orderId);

      if (orders.length === 0) {
        console.warn(`[Midtrans] No orders found for transaction ${orderId}`);
        return res.status(200).json({ success: true }); // Still return 200 to Midtrans
      }

      const updateOrderStatus = db.prepare("UPDATE orders SET status = ?, payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");

      if (transactionStatus === "capture" || transactionStatus === "settlement") {
        if (fraudStatus === "accept" || !fraudStatus) {
          // Payment success → confirmed + paid
          for (const order of orders) {
            updateOrderStatus.run("confirmed", "paid", order.id);
          }
          console.log(`[Midtrans] Orders confirmed & paid for transaction ${orderId}`);
        }
      } else if (transactionStatus === "pending") {
        // Waiting for payment
        for (const order of orders) {
          updateOrderStatus.run("pending", "unpaid", order.id);
        }
      } else if (transactionStatus === "deny" || transactionStatus === "cancel" || transactionStatus === "expire") {
        // Payment failed → cancelled
        for (const order of orders) {
          updateOrderStatus.run("cancelled", "failed", order.id);
          // Restore stock
          const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
          const restoreStock = db.prepare("UPDATE products SET stock = stock + ?, sold = sold - ? WHERE id = ?");
          items.forEach(i => restoreStock.run(i.quantity, i.quantity, i.product_id));
        }
        console.log(`[Midtrans] Orders cancelled for transaction ${orderId}`);
      }

      res.status(200).json({ success: true });
    })
    .catch((err) => {
      console.error("[Midtrans] Notification error:", err);
      res.status(500).json({ success: false });
    });
});

// POST /api/payment/status — Check payment status (for frontend polling)
router.post("/status", auth, (req, res) => {
  const { transaction_id } = req.body;

  if (!transaction_id) {
    return res.status(400).json({ success: false, message: "transaction_id wajib" });
  }

  const db = getDb();
  const orders = db.prepare(`
    SELECT id, order_number, status, payment_status, total
    FROM orders
    WHERE midtrans_transaction_id = ? AND user_id = ?
  `).all(transaction_id, req.user.id);

  if (orders.length === 0) {
    return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan" });
  }

  const allPaid = orders.every(o => o.payment_status === "paid");

  res.json({
    success: true,
    data: {
      transaction_id,
      orders,
      is_paid: allPaid,
      grand_total: orders.reduce((sum, o) => sum + o.total, 0),
    },
  });
});

// POST /api/payment/confirm — Frontend calls this after Snap onSuccess/onPending
// This replaces webhook for local development (Midtrans can't reach localhost)
router.post("/confirm", auth, async (req, res) => {
  const { transaction_id } = req.body;

  if (!transaction_id) {
    return res.status(400).json({ success: false, message: "transaction_id wajib" });
  }

  const db = getDb();
  const orders = db.prepare("SELECT id FROM orders WHERE midtrans_transaction_id = ? AND user_id = ?").all(transaction_id, req.user.id);

  if (orders.length === 0) {
    return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan" });
  }

  try {
    // Check actual status from Midtrans API
    console.log(`[Midtrans Confirm] Checking status for: ${transaction_id}`);
    const statusResponse = await coreApi.transaction.status(transaction_id);
    const transactionStatus = statusResponse.transaction_status;
    const fraudStatus = statusResponse.fraud_status;

    console.log(`[Midtrans Confirm] Transaction ${transaction_id}: status=${transactionStatus}, fraud=${fraudStatus}`);
    console.log(`[Midtrans Confirm] Full response:`, JSON.stringify(statusResponse, null, 2));

    const updateOrderStatus = db.prepare("UPDATE orders SET status = ?, payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");

    if (transactionStatus === "capture" || transactionStatus === "settlement") {
      if (fraudStatus === "accept" || !fraudStatus) {
        for (const order of orders) {
          updateOrderStatus.run("confirmed", "paid", order.id);
        }
        console.log(`[Midtrans Confirm] ✅ Orders marked as PAID`);
      }
    } else if (transactionStatus === "pending") {
      for (const order of orders) {
        updateOrderStatus.run("pending", "unpaid", order.id);
      }
      console.log(`[Midtrans Confirm] ⏳ Orders still PENDING`);
    } else if (transactionStatus === "deny" || transactionStatus === "cancel" || transactionStatus === "expire") {
      for (const order of orders) {
        updateOrderStatus.run("cancelled", "failed", order.id);
        const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
        const restoreStock = db.prepare("UPDATE products SET stock = stock + ?, sold = sold - ? WHERE id = ?");
        items.forEach(i => restoreStock.run(i.quantity, i.quantity, i.product_id));
      }
      console.log(`[Midtrans Confirm] ❌ Orders CANCELLED`);
    }

    res.json({
      success: true,
      data: {
        transaction_id,
        transaction_status: transactionStatus,
        fraud_status: fraudStatus,
        message: transactionStatus === "settlement" || transactionStatus === "capture" ? "Pembayaran berhasil" : `Status: ${transactionStatus}`,
      },
    });
  } catch (err) {
    // DO NOT mark as paid when API fails — log the error for debugging
    console.error("[Midtrans Confirm] ❌ API Error:", err.message);
    if (err.ApiResponse) {
      console.error("[Midtrans Confirm] API Response:", JSON.stringify(err.ApiResponse));
    }
    res.status(500).json({
      success: false,
      message: `Gagal verifikasi pembayaran: ${err.message}`,
      debug: err.ApiResponse || null,
    });
  }
});

module.exports = router;
