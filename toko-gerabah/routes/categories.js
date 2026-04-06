// routes/categories.js
const express = require('express');
const router = express.Router();
const cat = require('../controllers/categoryController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

// ==========================================
// 🔥 PUBLIC ROUTES - TANPA AUTHENTICATION 🔥
// ==========================================
// Siapa saja bisa melihat kategori (customer, kasir, admin, public)
router.get('/', cat.getAllCategories);
router.get('/:id', cat.getCategoryById);

// ==========================================
// PROTECTED ROUTES - HANYA ADMIN
// ==========================================
// Hanya admin yang bisa create, update, delete kategori
router.post(
  '/',
  authenticateToken,
  authorizeRole(['admin']),
  cat.createCategory
);

router.put(
  '/:id',
  authenticateToken,
  authorizeRole(['admin']),
  cat.updateCategory
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeRole(['admin']),
  cat.deleteCategory
);

module.exports = router;