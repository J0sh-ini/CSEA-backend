const pool = require('../config/db');

const eventRepo = {
  async create({ event_name, date, time, image, description }) {
    const { rows } = await pool.query(
      `INSERT INTO events (event_name, date, time, image, description)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [event_name, date, time, image || null, description || null]
    );
    return rows[0];
  },

  async findAll() {
    const { rows } = await pool.query('SELECT * FROM events ORDER BY date DESC, time DESC');
    return rows;
  },

  async findAllAvailable() {
    const { rows } = await pool.query(
      'SELECT * FROM events WHERE date >= CURRENT_DATE ORDER BY date ASC, time ASC'
    );
    return rows;
  },

  async findById(event_id) {
    const { rows } = await pool.query('SELECT * FROM events WHERE event_id = $1', [event_id]);
    return rows[0] || null;
  },

  async update(event_id, fields) {
    const keys = Object.keys(fields).filter((k) => fields[k] !== undefined);
    if (keys.length === 0) return this.findById(event_id);

    const setClauses = keys.map((k, i) => `${k} = $${i + 1}`);
    const values = keys.map((k) => fields[k]);
    values.push(event_id);

    const { rows } = await pool.query(
      `UPDATE events SET ${setClauses.join(', ')} WHERE event_id = $${values.length} RETURNING *`,
      values
    );
    return rows[0] || null;
  },

  async delete(event_id) {
    const { rows } = await pool.query('DELETE FROM events WHERE event_id = $1 RETURNING *', [event_id]);
    return rows[0] || null;
  },
};

module.exports = eventRepo;
