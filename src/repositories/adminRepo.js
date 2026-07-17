const pool = require('../config/db');

const adminRepo = {
  async findByEmail(email) {
    const { rows } = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);
    return rows[0] || null;
  },
};

module.exports = adminRepo;
