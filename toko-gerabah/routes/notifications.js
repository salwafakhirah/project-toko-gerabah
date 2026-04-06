// routes/notifications.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/authMiddleware');

// SEMUA RUTE BUTUH TOKEN
router.use(authenticateToken);

// GET all notifications for user
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM notifications 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [req.user.id]
    );
    res.json({ status: 'success', data: result.rows });
  } catch (err) {
    console.error('Error getting notifications:', err);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
});

// GET unread count
router.get('/unread-count', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = FALSE',
      [req.user.id]
    );
    res.json({ status: 'success', count: parseInt(result.rows[0].count) });
  } catch (err) {
    console.error('Error getting unread count:', err);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
});

// Mark as read
router.put('/:id/read', async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    res.json({ status: 'success', message: 'Notifikasi dibaca' });
  } catch (err) {
    console.error('Error marking notification as read:', err);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
});

// Mark all as read
router.put('/read-all', async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = $1',
      [req.user.id]
    );
    res.json({ status: 'success', message: 'Semua notifikasi dibaca' });
  } catch (err) {
    console.error('Error marking all as read:', err);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
});

// Delete notification
router.delete('/:id', async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    res.json({ status: 'success', message: 'Notifikasi dihapus' });
  } catch (err) {
    console.error('Error deleting notification:', err);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
});

module.exports = router;