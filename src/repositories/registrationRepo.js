const pool = require('../config/db');

const registrationRepo = {
  async register(registration_number, college, event_id) {
    const { rows } = await pool.query(
      `INSERT INTO registrations (registration_number, college, event_id)
       VALUES ($1, $2, $3) RETURNING *`,
      [registration_number, college, event_id]
    );
    return rows[0];
  },

  async unregister(registration_number, college, event_id) {
    const { rows } = await pool.query(
      `DELETE FROM registrations
       WHERE registration_number = $1 AND college = $2 AND event_id = $3
       RETURNING *`,
      [registration_number, college, event_id]
    );
    return rows[0] || null;
  },

  async exists(registration_number, college, event_id) {
    const { rows } = await pool.query(
      'SELECT 1 FROM registrations WHERE registration_number = $1 AND college = $2 AND event_id = $3',
      [registration_number, college, event_id]
    );
    return rows.length > 0;
  },

  async findByStudent(registration_number, college) {
    const { rows } = await pool.query(
      `SELECT r.registered_at, e.*
       FROM registrations r
       JOIN events e ON r.event_id = e.event_id
       WHERE r.registration_number = $1 AND r.college = $2
       ORDER BY e.date DESC`,
      [registration_number, college]
    );
    return rows;
  },

  async findByEvent(event_id) {
    const { rows } = await pool.query(
      `SELECT r.registered_at,
              s.registration_number, s.college, s.department, s.year, s.email, s.contact_no
       FROM registrations r
       JOIN students s ON r.registration_number = s.registration_number AND r.college = s.college
       WHERE r.event_id = $1
       ORDER BY r.registered_at DESC`,
      [event_id]
    );
    return rows;
  },

  async getEventStats(event_id) {
    const total = await pool.query(
      'SELECT COUNT(*)::int AS total FROM registrations WHERE event_id = $1',
      [event_id]
    );

    const byYear = await pool.query(
      `SELECT s.year, COUNT(*)::int AS count
       FROM registrations r
       JOIN students s ON r.registration_number = s.registration_number AND r.college = s.college
       WHERE r.event_id = $1
       GROUP BY s.year ORDER BY s.year`,
      [event_id]
    );

    const byDepartment = await pool.query(
      `SELECT s.department, COUNT(*)::int AS count
       FROM registrations r
       JOIN students s ON r.registration_number = s.registration_number AND r.college = s.college
       WHERE r.event_id = $1
       GROUP BY s.department ORDER BY count DESC`,
      [event_id]
    );

    const byCollege = await pool.query(
      `SELECT s.college, COUNT(*)::int AS count
       FROM registrations r
       JOIN students s ON r.registration_number = s.registration_number AND r.college = s.college
       WHERE r.event_id = $1
       GROUP BY s.college ORDER BY count DESC`,
      [event_id]
    );

    return {
      total_participants: total.rows[0]?.total || 0,
      by_year: byYear.rows,
      by_department: byDepartment.rows,
      by_college: byCollege.rows,
    };
  },

  async getAllRegistrations() {
    const { rows } = await pool.query(
      `SELECT r.registered_at, r.event_id, e.event_name, e.date,
              s.registration_number, s.college, s.department, s.year, s.email, s.contact_no
       FROM registrations r
       JOIN students s ON r.registration_number = s.registration_number AND r.college = s.college
       JOIN events e ON r.event_id = e.event_id
       ORDER BY e.date DESC, r.registered_at DESC`
    );
    return rows;
  },
};

module.exports = registrationRepo;
