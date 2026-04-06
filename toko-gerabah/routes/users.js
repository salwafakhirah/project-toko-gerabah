const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, authorizeRole, restrictSelfAction } = require('../middleware/authMiddleware');
const pool = require('../config/db');

router.get('/', 
  authenticateToken, 
  authorizeRole(['admin']), 
  async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, role, is_active FROM users ORDER BY id ASC'
    );
    res.json({ status: "success", data: result.rows });
  } catch (err) {
    res.status(500).json({ status: "error", message: 'Server error' });
  }
});

router.post('/register', 
  authenticateToken, 
  authorizeRole(['admin']), 
  userController.registerUser);

router.get('/profile', authenticateToken, 
  userController.getProfile);

router.put('/deactivate/:id', 
  authenticateToken, 
  restrictSelfAction(['admin']), 
  userController.deactivateUser);

module.exports = router;
