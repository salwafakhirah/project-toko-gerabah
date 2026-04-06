const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Middleware untuk verifikasi JWT
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'failed',
      message: 'Token tidak ditemukan, silakan login kembali'
    });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
    if (err) {
      return res.status(403).json({
        status: 'failed',
        message: 'Token tidak valid atau sudah expired'
      });
    }

    req.user = payload; // { id, username, role }
    next();
  });
}

/**
 * Middleware untuk membatasi akses berdasarkan role
 * @param {Array} allowedRoles - contoh: ['admin', 'kasir']
 */
function authorizeRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'failed',
        message: 'User tidak terautentikasi'
      });
    }

    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'failed',
        message: `Akses ditolak: Role ${req.user.role} tidak diizinkan`
      });
    }

    next();
  };
}

/**
 * Middleware untuk mencegah user melakukan aksi pada dirinya sendiri
 * @param {Array} allowedRoles - hanya role tertentu yang dicek
 */
function restrictSelfAction(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'failed',
        message: 'User tidak terautentikasi'
      });
    }

    // Cek apakah role termasuk yang dibatasi
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'failed',
        message: `Role ${req.user.role} tidak diizinkan`
      });
    }

    const targetId = req.params.id;
    if (!targetId) {
      return res.status(400).json({
        status: 'failed',
        message: 'Parameter ID tidak ditemukan'
      });
    }

    // Cek self-action
    if (String(req.user.id) === String(targetId)) {
      return res.status(403).json({
        status: 'failed',
        message: 'Aksi ditolak: Tidak boleh melakukan tindakan pada akun sendiri'
      });
    }

    next();
  };
}

// Export middleware
module.exports = { authenticateToken, authorizeRole, restrictSelfAction };
