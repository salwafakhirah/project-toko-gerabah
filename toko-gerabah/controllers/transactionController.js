const pool = require('../config/db');

// ==========================
// 1. GET ALL TRANSACTIONS
// ==========================
const getAllTransactions = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, u.username as kasir_name
      FROM transactions t
      JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
    `);

    res.json({ status: "success", data: result.rows });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Gagal mengambil riwayat transaksi" });
  }
};

// ==========================
// 2. GET TRANSACTION BY ID
// ==========================
const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM transactions WHERE id=$1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "failed",
        message: "Transaksi tidak ditemukan"
      });
    }

    res.json({ status: "success", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Gagal mengambil transaksi" });
  }
};

// ==========================
// 3. CREATE TRANSACTION
// ==========================
const createTransaction = async (req, res) => {
  const user_id = req.user.id;
  const { customer_id, items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ status: "failed", message: "Daftar item tidak boleh kosong" });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const insertTx = await client.query(
      'INSERT INTO transactions (user_id, customer_id, total) VALUES ($1,$2,0) RETURNING id',
      [user_id, customer_id || null]
    );

    const txId = insertTx.rows[0].id;
    let total = 0;

    for (let it of items) {
      const prod = await client.query(
        'SELECT name, price, stock FROM products WHERE id=$1 FOR UPDATE',
        [it.product_id]
      );

      if (!prod.rows.length) {
        throw { status: 404, message: "Produk tidak ditemukan" };
      }

      if (prod.rows[0].stock < it.quantity) {
        throw {
          status: 400,
          message: `Stok produk '${prod.rows[0].name}' tidak cukup`
        };
      }

      const subtotal = prod.rows[0].price * it.quantity;
      total += subtotal;

      await client.query(
        'INSERT INTO transaction_items (transaction_id, product_id, quantity, subtotal) VALUES ($1,$2,$3,$4)',
        [txId, it.product_id, it.quantity, subtotal]
      );

      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id=$2',
        [it.quantity, it.product_id]
      );
    }

    await client.query(
      'UPDATE transactions SET total=$1 WHERE id=$2',
      [total, txId]
    );

    await client.query('COMMIT');
    res.status(201).json({
      status: "success",
      message: "Transaksi berhasil",
      transaction_id: txId,
      total
    });

  } catch (err) {
    await client.query('ROLLBACK');
    res.status(err.status || 500).json({ status: "failed", message: err.message });
  } finally {
    client.release();
  }
};

// ==========================
// 4. UPDATE TRANSACTION (DUMMY)
// ==========================
const updateTransaction = async (req, res) => {
  return res.status(403).json({ status: "failed" });
};

// ==========================
// 5. DELETE TRANSACTION (DUMMY)
// ==========================
const deleteTransaction = async (req, res) => {
  return res.status(403).json({ status: "failed" });
};

module.exports = {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction
};
