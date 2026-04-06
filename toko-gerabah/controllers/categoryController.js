const pool = require('../config/db');

// ==========================================
// 1. GET ALL CATEGORIES
// ==========================================
const getAllCategories = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY id ASC');
    res.json({
      status: "success",
      data: result.rows
    });
  } catch (err) {
    console.error('getAllCategories error:', err);
    res.status(500).json({ status: "error", message: 'Gagal memuat kategori' });
  }
};

// ==========================================
// 2. GET CATEGORY BY ID (INI YANG TADI HILANG)
// ==========================================
const getCategoryById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ status: "failed", message: 'Kategori tidak ditemukan' });
    }
    res.json({
      status: "success",
      data: result.rows[0]
    });
  } catch (err) {
    console.error('getCategoryById error:', err);
    res.status(500).json({ status: "error", message: 'Server error' });
  }
};

// ==========================================
// 3. CREATE CATEGORY
// ==========================================
const createCategory = async (req, res) => {
  const { name, description } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ status: "failed", message: 'Nama kategori wajib diisi' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
      [name.trim(), description || null]
    );
    res.status(201).json({ status: "success", data: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ status: "failed", message: 'Nama kategori sudah ada' });
    }
    res.status(500).json({ status: "error", message: 'Server error' });
  }
};

// ==========================================
// 4. UPDATE CATEGORY
// ==========================================
const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  try {
    const result = await pool.query(
      'UPDATE categories SET name=$1, description=$2 WHERE id=$3 RETURNING *',
      [name, description, id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ status: "failed", message: 'Kategori tidak ditemukan' });
    }
    res.json({ status: "success", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ status: "error", message: 'Server error' });
  }
};

// ==========================================
// 5. DELETE CATEGORY
// ==========================================
const deleteCategory = async (req, res) => {
  const { id } = req.params;
  try {
    const check = await pool.query('SELECT 1 FROM products WHERE category_id = $1 LIMIT 1', [id]);
    if (check.rows.length > 0) {
      return res.status(400).json({
        status: "failed",
        message: 'Kategori tidak bisa dihapus karena masih digunakan oleh produk'
      });
    }
    const result = await pool.query('DELETE FROM categories WHERE id=$1 RETURNING *', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ status: "failed", message: 'Kategori tidak ditemukan' });
    }
    res.json({ status: "success", message: 'Kategori berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ status: "error", message: 'Server error' });
  }
};

// ==========================================
// EKSPOR (PASTIKAN SEMUA NAMA DI SINI ADA DI ATAS)
// ==========================================
module.exports = { 
  getAllCategories, 
  getCategoryById, // Sekarang sudah aman karena sudah didefinisikan di atas
  createCategory, 
  updateCategory, 
  deleteCategory 
};