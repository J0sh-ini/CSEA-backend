const pool = require('../config/db');

const studentRepo = {
  async create({ registration_number, college, department, year, email, contact_no, password, name }) {
    const { rows } = await pool.query(
      `INSERT INTO students (registration_number, college, department, year, email, contact_no, password, name)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING registration_number, college, department, year, email, contact_no, name, created_at`,
      [registration_number, college, department, year, email, contact_no, password, name]
    );
    return rows[0];
  },

  async findByEmail(email) {
    const { rows } = await pool.query('SELECT * FROM students WHERE email = $1', [email]);
    return rows[0] || null;
  },

  async findByPK(registration_number, college) {
    const { rows } = await pool.query(
      `SELECT registration_number, college, department, year, email, contact_no, name, created_at
       FROM students WHERE registration_number = $1 AND college = $2`,
      [registration_number, college]
    );
    return rows[0] || null;
  },
};

module.exports = studentRepo;
