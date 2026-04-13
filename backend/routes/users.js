const express = require("express");
const bcrypt = require("bcryptjs");
const { getDb } = require("../config/database");
const { auth } = require("../middleware/auth");

const router = express.Router();

// GET /api/users/profile
router.get("/profile", auth, (req, res) => {
  const db = getDb();
  const user = db.prepare("SELECT id, name, email, role, avatar, phone, store_name, store_description, created_at FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: "User tidak ditemukan" });
  res.json({ success: true, data: user });
});

// PUT /api/users/profile
router.put("/profile", auth, (req, res) => {
  const { name, phone, store_name, store_description } = req.body;
  const db = getDb();

  db.prepare("UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), store_name = COALESCE(?, store_name), store_description = COALESCE(?, store_description) WHERE id = ?")
    .run(name, phone, store_name, store_description, req.user.id);

  const user = db.prepare("SELECT id, name, email, role, avatar, phone, store_name, store_description FROM users WHERE id = ?").get(req.user.id);
  res.json({ success: true, message: "Profil diperbarui", data: user });
});

// PUT /api/users/password
router.put("/password", auth, (req, res) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password || new_password.length < 6) {
    return res.status(400).json({ success: false, message: "Password minimal 6 karakter" });
  }

  const db = getDb();
  const user = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(req.user.id);
  if (!bcrypt.compareSync(current_password, user.password_hash)) {
    return res.status(400).json({ success: false, message: "Password lama salah" });
  }

  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(bcrypt.hashSync(new_password, 10), req.user.id);
  res.json({ success: true, message: "Password berhasil diubah" });
});

module.exports = router;
