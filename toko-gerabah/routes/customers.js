// routes/customers.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const jwt = require('jsonwebtoken');

// ==========================================
// GET ALL CUSTOMERS (ADMIN ONLY)
// ==========================================
router.get('/', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ 
      status: 'failed',
      message: 'Token tidak ditemukan' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Hanya admin yang bisa lihat semua customer
    if (decoded.role !== 'admin') {
      return res.status(403).json({ 
        status: 'failed',
        message: 'Akses ditolak. Hanya admin' 
      });
    }

    const result = await pool.query(
      'SELECT id, username, email, phone, address, created_at FROM customers ORDER BY id'
    );

    res.json({
      status: 'success',
      data: result.rows
    });

  } catch (err) {
    console.error('❌ Get customers error:', err);
    res.status(500).json({ 
      status: 'error',
      message: 'Server error' 
    });
  }
});

// ==========================================
// REGISTER CUSTOMER
// ==========================================
router.post('/register', async (req, res) => {
  const { username, email, password, phone, address } = req.body;

  console.log('📝 [REGISTER] Request:', { username, email });

  if (!username || !email || !password) {
    return res.status(400).json({ 
      status: 'failed',
      message: 'Username, email, dan password harus diisi' 
    });
  }

  try {
    const existing = await pool.query(
      'SELECT id FROM customers WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ 
        status: 'failed',
        message: 'Email atau username sudah terdaftar' 
      });
    }

    const result = await pool.query(
      `INSERT INTO customers (username, email, password, phone, address)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, username, email`,
      [username, email, password, phone || null, address || null]
    );

    const token = jwt.sign(
      { id: result.rows[0].id, username: result.rows[0].username, email: result.rows[0].email, role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      status: 'success',
      message: 'Registrasi berhasil!',
      accessToken: token,
      customer: result.rows[0]
    });

  } catch (err) {
    console.error('❌ Register error:', err);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
});

// ==========================================
// LOGIN CUSTOMER
// ==========================================
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      'SELECT * FROM customers WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ 
        status: 'failed',
        message: 'Email atau password salah' 
      });
    }

    const customer = result.rows[0];

    if (password !== customer.password) {
      return res.status(401).json({ 
        status: 'failed',
        message: 'Email atau password salah' 
      });
    }

    const token = jwt.sign(
      { id: customer.id, username: customer.username, email: customer.email, role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      status: 'success',
      message: 'Login berhasil',
      accessToken: token,
      customer: {
        id: customer.id,
        username: customer.username,
        email: customer.email,
        phone: customer.phone,
        address: customer.address
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
});

module.exports = router;