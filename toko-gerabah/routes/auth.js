const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const jwt = require('jsonwebtoken');

let refreshTokens = []; 

function generateAccessToken(user) {
    return jwt.sign(user, process.env.JWT_SECRET, {
        expiresIn: '1h'  // ← LANGSUNG PAKAI STRING
    });
}

function generateRefreshToken(user) {
    const refreshToken = jwt.sign(user, process.env.JWT_REFRESH_SECRET, {
        expiresIn: '7d'  // ← LANGSUNG PAKAI STRING
    });
    refreshTokens.push(refreshToken);
    return refreshToken;
}

/* ================================================
   REGISTER
================================================ */
router.post('/register', async (req, res) => {
    const { username, password, role } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Lengkapi data' });

    try {
        const newUser = await pool.query(
            `INSERT INTO users (username, password, role, is_active)
             VALUES ($1, $2, $3, TRUE)
             RETURNING id, username, role`,
            [username, password, role || 'kasir']
        );
        res.status(201).json({ message: 'Register berhasil', user: newUser.rows[0] });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

/* ================================================
   LOGIN
================================================ */
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    console.log("--- Mencoba Login ---");
    console.log("Username Input:", username);
    console.log("Password Input:", password);

    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE username=$1 AND is_active=TRUE',
            [username]
        );

        if (result.rows.length === 0) {
            console.log("Hasil: User tidak ditemukan di DB");
            return res.status(401).json({ message: 'User tidak ditemukan' });
        }

        const user = result.rows[0];
        console.log("Password di DB:", user.password);

        if (password !== user.password) {
            console.log("Hasil: Password tidak cocok!");
            return res.status(401).json({ message: 'Password salah' });
        }

        console.log("✅ Password cocok, membuat token...");

        const userData = { id: user.id, username: user.username, role: user.role };
        
        const accessToken = generateAccessToken(userData);
        const refreshToken = generateRefreshToken(userData);

        console.log("✅ Token berhasil dibuat");

        res.json({
            message: 'Login berhasil',
            accessToken,
            refreshToken,
            user: userData
        });
        
    } catch (err) {
        console.error("❌ ERROR DETAIL:", err);
        res.status(500).json({ 
            message: 'Server error', 
            error: err.message 
        });
    }
});

// Refresh-token
router.post('/refresh-token', (req, res) => { 
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
        return res.status(401).json({ message: 'Refresh token diperlukan' });
    }
    
    if (!refreshTokens.includes(refreshToken)) {
        return res.status(403).json({ message: 'Refresh token tidak valid' });
    }
    
    jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Refresh token expired' });
        }
        
        const newAccessToken = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        
        res.json({ accessToken: newAccessToken });
    });
});

// Logout
router.post('/logout', (req, res) => {
    const { refreshToken } = req.body;
    refreshTokens = refreshTokens.filter(token => token !== refreshToken);
    res.json({ message: 'Logout berhasil' });
});

module.exports = router;