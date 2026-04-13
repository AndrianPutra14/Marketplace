const express = require("express");
const { getDb } = require("../config/database");

const router = express.Router();

// GET /api/categories
router.get("/", (req, res) => {
  const db = getDb();
  const categories = db.prepare(`
    SELECT c.*, COUNT(p.id) as product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
    GROUP BY c.id
    ORDER BY c.name ASC
  `).all();

  res.json({ success: true, data: categories });
});

// GET /api/categories/:slug/products
router.get("/:slug/products", (req, res) => {
  const { page = 1, limit = 20, sort = "newest" } = req.query;
  const db = getDb();

  const category = db.prepare("SELECT * FROM categories WHERE slug = ?").get(req.params.slug);
  if (!category) {
    return res.status(404).json({ success: false, message: "Kategori tidak ditemukan" });
  }

  let orderBy = "p.created_at DESC";
  if (sort === "price_asc") orderBy = "p.price ASC";
  else if (sort === "price_desc") orderBy = "p.price DESC";
  else if (sort === "best_selling") orderBy = "p.sold DESC";
  else if (sort === "rating") orderBy = "p.rating DESC";

  const offset = (Number(page) - 1) * Number(limit);
  const total = db.prepare("SELECT COUNT(*) as c FROM products WHERE category_id = ? AND is_active = 1").get(category.id).c;

  const products = db.prepare(`
    SELECT p.*, u.store_name as seller_name
    FROM products p
    LEFT JOIN users u ON p.seller_id = u.id
    WHERE p.category_id = ? AND p.is_active = 1
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `).all(category.id, Number(limit), offset);

  res.json({
    success: true,
    data: { category, products },
    meta: { currentPage: Number(page), totalPages: Math.ceil(total / Number(limit)), totalItems: total },
  });
});

module.exports = router;
