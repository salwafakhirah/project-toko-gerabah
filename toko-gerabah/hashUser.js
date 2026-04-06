// hashUser.js
const bcrypt = require('bcrypt');
const pool = require('./config/db');

async function hashAll() {
  try {
    const { rows } = await pool.query('SELECT id, password FROM users');
    for (let u of rows) {
      if (!u.password) continue;
      if (u.password.startsWith('$2b$') || u.password.startsWith('$2a$')) continue;
      const hashed = await bcrypt.hash(u.password, 10);
      await pool.query('UPDATE users SET password=$1 WHERE id=$2', [hashed, u.id]);
      console.log('Hashed id', u.id);
    }
    console.log('Done');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
hashAll();
