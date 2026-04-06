const pool = require('../config/db');
const bcrypt = require('bcrypt');

// ======================
// REGISTER USER (ADMIN)
// ======================
const registerUser = async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ message: 'username, password, role required' });
  }

  const normalizedRole = role.toLowerCase();
  if (!['admin', 'kasir'].includes(normalizedRole)) {
    return res.status(400).json({ message: 'Role tidak valid (admin | kasir)' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (username, password, role, is_active)
       VALUES ($1, $2, $3, TRUE)`,
      [username, hashed, normalizedRole]
    );

    res.status(201).json({
      status: "success",
      message: "User berhasil didaftarkan"
    });

  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Username sudah terdaftar' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// ======================
// GET PROFILE
// ======================
const getProfile = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, role, is_active FROM users WHERE id=$1`,
      [req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.json({
      status: "success",
      data: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ======================
// DEACTIVATE USER (ADMIN)
// ======================
const deactivateUser = async (req, res) => {
  const user_id = req.params.id;

  try {
    const result = await pool.query(
      `UPDATE users 
       SET is_active=false, refresh_token=NULL 
       WHERE id=$1 RETURNING username`,
      [user_id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.json({
      status: "success",
      message: `User ${result.rows[0].username} berhasil dinonaktifkan`
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  registerUser,
  getProfile,
  deactivateUser
};
