const express = require("express");
const { getDb } = require("../config/database");
const { optionalAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/products — list with search, filter, sort, pagination
router.get("/", optionalAuth, (req, res) => {
  const { search, category, min_price, max_price, sort, featured, page = 1, limit = 20 } = req.query;
  const db = getDb();

  let where = ["p.is_active = 1"];
  let params = [];

  if (search) {
    where.push("(p.title LIKE ? OR p.description LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  if (category) {
    where.push("c.slug = ?");
    params.push(category);
  }
  if (min_price) {
    where.push("p.price >= ?");
    params.push(Number(min_price));
  }
  if (max_price) {
    where.push("p.price <= ?");
    params.push(Number(max_price));
  }
  if (featured === "true") {
    where.push("p.is_featured = 1");
  }

  let orderBy = "p.created_at DESC";
  if (sort === "price_asc") orderBy = "p.price ASC";
  else if (sort === "price_desc") orderBy = "p.price DESC";
  else if (sort === "best_selling") orderBy = "p.sold DESC";
  else if (sort === "rating") orderBy = "p.rating DESC";
  else if (sort === "newest") orderBy = "p.created_at DESC";

  const offset = (Number(page) - 1) * Number(limit);

  const countSql = `SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE ${where.join(" AND ")}`;
  const total = db.prepare(countSql).get(...params).total;

  const sql = `
    SELECT p.*, c.name as category_name, c.slug as category_slug,
           u.name as seller_name, u.store_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN users u ON p.seller_id = u.id
    WHERE ${where.join(" AND ")}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `;

  const products = db.prepare(sql).all(...params, Number(limit), offset);

  res.json({
    success: true,
    data: products,
    meta: {
      currentPage: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      totalItems: total,
      itemsPerPage: Number(limit),
    },
  });
});

// GET /api/products/:id — product detail
router.get("/:id", (req, res) => {
  const db = getDb();
  const product = db.prepare(`
    SELECT p.*, c.name as category_name, c.slug as category_slug,
           u.name as seller_name, u.store_name, u.avatar as seller_avatar, u.id as seller_user_id
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN users u ON p.seller_id = u.id
    WHERE p.id = ?
  `).get(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });
  }

  // Get reviews
  const reviews = db.prepare(`
    SELECT r.*, u.name as user_name, u.avatar as user_avatar
    FROM reviews r
    LEFT JOIN users u ON r.user_id = u.id
    WHERE r.product_id = ?
    ORDER BY r.created_at DESC
    LIMIT 10
  `).all(req.params.id);

  // Get related products (same category)
  const related = db.prepare(`
    SELECT id, title, slug, price, compare_price, image, rating, sold
    FROM products
    WHERE category_id = ? AND id != ? AND is_active = 1
    ORDER BY sold DESC
    LIMIT 4
  `).all(product.category_id, product.id);

  res.json({
    success: true,
    data: { ...product, reviews, related },
  });
});

module.exports = router;
