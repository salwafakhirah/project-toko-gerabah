const express = require('express');
const router = express.Router();

// 1. IMPORT CONTROLLER (Nama variabel harus konsisten)
const transactionController = require('../controllers/transactionController');

// 2. IMPORT MIDDLEWARE
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

// 3. DEFINISI RUTE
// Format: router.METODE('URL', MIDDLEWARE, CONTROLLER.NAMA_FUNGSI)

router.get('/', 
  authenticateToken, 
  authorizeRole(['kasir']), 
  transactionController.getAllTransactions // Memanggil fungsi di controller
);

router.get('/:id', 
  authenticateToken, 
  authorizeRole(['kasir']), 
  transactionController.getTransactionById
);

router.post('/', 
  authenticateToken, 
  authorizeRole(['kasir']), 
  transactionController.createTransaction
);

router.put('/:id', 
  authenticateToken, 
  authorizeRole(['kasir']), 
  transactionController.updateTransaction
);

router.delete('/:id', 
  authenticateToken, 
  authorizeRole(['kasir']), 
  transactionController.deleteTransaction
);

module.exports = router;