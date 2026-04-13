const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getDb } = require("../config/database");
const { auth, JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

// POST /api/auth/register
router.post("/register", (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "Nama, email, dan password wajib diisi" });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: "Password minimal 6 karakter" });
  }

  const db = getDb();
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res.status(400).json({ success: false, message: "Email sudah terdaftar" });
  }

  const password_hash = bcrypt.hashSync(password, 10);
  const userRole = role === "seller" ? "seller" : "buyer";

  const result = db.prepare(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
  ).run(name, email, password_hash, userRole);

  const user = db.prepare("SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?").get(result.lastInsertRowid);

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

  res.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: { user, token },
  });
});

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email dan password wajib diisi" });
  }

  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ success: false, message: "Email atau password salah" });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

  const { password_hash, ...userData } = user;

  res.json({
    success: true,
    message: "Login berhasil",
    data: { user: userData, token },
  });
});

// GET /api/auth/me
router.get("/me", auth, (req, res) => {
  const db = getDb();
  const user = db.prepare("SELECT id, name, email, role, avatar, phone, store_name, store_description, created_at FROM users WHERE id = ?").get(req.user.id);

  if (!user) {
    return res.status(404).json({ success: false, message: "User tidak ditemukan" });
  }

  res.json({ success: true, data: user });
});

module.exports = router;
