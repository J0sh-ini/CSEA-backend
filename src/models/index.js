const pool = require('../config/db');

/**
 * Lightweight connectivity check — tables are created by scripts/setup.js.
 */
const verifyConnection = async () => {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    console.log('✓ Database connection verified');
  } finally {
    client.release();
  }
};

module.exports = { verifyConnection };
