const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

// ==========================================
// 1. GET ALL PRODUCTS (PUBLIC - untuk customer)
// ==========================================
const getAllProducts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id, p.name, p.price, p.stock, p.category_id, p.image,
        c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id ASC
    `);

    res.json({
      status: 'success',
      data: result.rows
    });
  } catch (err) {
    console.error('getAllProducts error:', err);
    res.status(500).json({
      status: 'error',
      message: 'Gagal mengambil data produk'
    });
  }
};

// ==========================================
// 2. GET PRODUCT BY ID (PUBLIC)
// ==========================================
const getProductById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(`
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1
    `, [id]);

    if (!result.rows.length) {
      return res.status(404).json({
        status: 'failed',
        message: 'Produk tidak ditemukan'
      });
    }

    res.json({
      status: 'success',
      data: result.rows[0]
    });
  } catch (err) {
    console.error('getProductById error:', err);
    res.status(500).json({
      status: 'error',
      message: 'Server error'
    });
  }
};

// ==========================================
// 3. CREATE PRODUCT (ADMIN) - DENGAN UPLOAD GAMBAR
// ==========================================
const createProduct = async (req, res) => {
  const { name, price, stock, category_id } = req.body;
  const image = req.file ? req.file.filename : null; // ← nama file dari upload

  // Validasi
  if (!name || price == null || stock == null) {
    // Hapus file jika ada
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({
      status: 'failed',
      message: 'Nama, harga, dan stok wajib diisi'
    });
  }

  if (price < 0 || stock < 0) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({
      status: 'failed',
      message: 'Harga dan stok tidak boleh negatif'
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO products (name, price, stock, category_id, image)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, price, stock, category_id || null, image]
    );

    res.status(201).json({
      status: 'success',
      message: 'Produk berhasil dibuat',
      data: result.rows[0]
    });
  } catch (err) {
    // Hapus file jika gagal simpan ke DB
    if (req.file) fs.unlinkSync(req.file.path);

    if (err.code === '23503') {
      return res.status(400).json({
        status: 'failed',
        message: 'Kategori tidak valid'
      });
    }

    console.error('createProduct error:', err);
    res.status(500).json({
      status: 'error',
      message: 'Server error saat membuat produk'
    });
  }
};

// ==========================================
// 4. UPDATE PRODUCT (ADMIN) - DENGAN UPLOAD GAMBAR BARU
// ==========================================
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, price, stock, category_id } = req.body;
  const newImage = req.file ? req.file.filename : null;

  if (price != null && price < 0 || stock != null && stock < 0) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({
      status: 'failed',
      message: 'Harga dan stok tidak boleh negatif'
    });
  }

  try {
    // Ambil data produk lama (untuk hapus gambar lama nanti)
    const oldProduct = await pool.query('SELECT image FROM products WHERE id = $1', [id]);
    if (oldProduct.rows.length === 0) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        status: 'failed',
        message: 'Produk tidak ditemukan'
      });
    }

    // Update query dinamis
    let query = `UPDATE products SET
      name = COALESCE($1, name),
      price = COALESCE($2, price),
      stock = COALESCE($3, stock),
      category_id = COALESCE($4, category_id)`;
    let values = [name, price, stock, category_id];
    let paramIndex = 5;

    if (newImage) {
      query += `, image = $${paramIndex}`;
      values.push(newImage);
      paramIndex++;
    }

    query += ` WHERE id = $${paramIndex} RETURNING *`;
    values.push(id);

    const result = await pool.query(query, values);

    // Hapus gambar lama jika ada gambar baru
    if (newImage && oldProduct.rows[0].image) {
      const oldImagePath = path.join(__dirname, '../uploads', oldProduct.rows[0].image);
      if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
    }

    res.json({
      status: 'success',
      message: 'Produk berhasil diperbarui',
      data: result.rows[0]
    });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);

    if (err.code === '23503') {
      return res.status(400).json({
        status: 'failed',
        message: 'Kategori tidak valid'
      });
    }

    console.error('updateProduct error:', err);
    res.status(500).json({
      status: 'error',
      message: 'Server error saat memperbarui produk'
    });
  }
};

// ==========================================
// 5. DELETE PRODUCT (ADMIN) - HAPUS JUGA FILE GAMBAR
// ==========================================
const deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    // Cek apakah produk digunakan di transaksi
    const used = await pool.query(
      'SELECT 1 FROM transaction_items WHERE product_id = $1 LIMIT 1',
      [id]
    );

    if (used.rows.length) {
      return res.status(400).json({
        status: 'failed',
        message: 'Produk tidak bisa dihapus karena sudah digunakan di transaksi'
      });
    }

    // Ambil nama file gambar sebelum hapus
    const product = await pool.query('SELECT image FROM products WHERE id = $1', [id]);

    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 RETURNING *',
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        status: 'failed',
        message: 'Produk tidak ditemukan'
      });
    }

    // Hapus file gambar jika ada
    if (product.rows[0]?.image) {
      const imagePath = path.join(__dirname, '../uploads', product.rows[0].image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    res.json({
      status: 'success',
      message: 'Produk berhasil dihapus'
    });
  } catch (err) {
    console.error('deleteProduct error:', err);
    res.status(500).json({
      status: 'error',
      message: 'Server error saat menghapus produk'
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};