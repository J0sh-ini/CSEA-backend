require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, resolve));

// ── Create database if it doesn't exist ─────────────────────────────
async function createDatabase() {
  const pool = new Pool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres',
  });

  try {
    const { rows } = await pool.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [process.env.DB_NAME]
    );
    if (rows.length === 0) {
      // CREATE DATABASE cannot run inside a transaction
      await pool.query(`CREATE DATABASE "${process.env.DB_NAME}"`);
      console.log(`✓ Database "${process.env.DB_NAME}" created`);
    } else {
      console.log(`✓ Database "${process.env.DB_NAME}" already exists`);
    }
  } finally {
    await pool.end();
  }
}

// ── Create all tables ────────────────────────────────────────────────
async function createTables() {
  const pool = new Pool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS admins (
        email       VARCHAR(100) PRIMARY KEY,
        password    VARCHAR(255) NOT NULL,
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS students (
        registration_number VARCHAR(20)  NOT NULL,
        college             VARCHAR(150) NOT NULL,
        department          VARCHAR(150) NOT NULL,
        year                INT NOT NULL CHECK (year >= 1 AND year <= 5),
        email               VARCHAR(100) UNIQUE NOT NULL,
        contact_no          VARCHAR(15)  NOT NULL,
        password            VARCHAR(255) NOT NULL,
        name                VARCHAR(50),
        created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (registration_number, college)
      );
    `);

    

    await client.query(`
      CREATE TABLE IF NOT EXISTS events (
        event_id    SERIAL PRIMARY KEY,
        event_name  VARCHAR(250) NOT NULL,
        date        DATE NOT NULL,
        time        TIME NOT NULL,
        image       VARCHAR(500),
        description TEXT,
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS registrations (
        registration_number VARCHAR(20)  NOT NULL,
        college             VARCHAR(150) NOT NULL,
        event_id            INT NOT NULL,
        registered_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (registration_number, college, event_id),
        FOREIGN KEY (registration_number, college)
          REFERENCES students(registration_number, college) ON DELETE CASCADE,
        FOREIGN KEY (event_id)
          REFERENCES events(event_id) ON DELETE CASCADE
      );
    `);

    await client.query('COMMIT');
    console.log('✓ All tables created');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

// ── Add an admin interactively ───────────────────────────────────────
async function addAdmin() {
  const email = (await ask('Admin email: ')).trim();
  const password = (await ask('Admin password: ')).trim();

  if (!email || !password) {
    console.error('✗ Email and password are required.');
    return;
  }

  const pool = new Pool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    const hashed = await bcrypt.hash(password, 12);
    await pool.query(
      `INSERT INTO admins (email, password) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET password = $2`,
      [email, hashed]
    );
    console.log(`✓ Admin "${email}" added / updated`);
  } finally {
    await pool.end();
  }
}

// ── Main ─────────────────────────────────────────────────────────────
async function main() {
  const flag = process.argv[2];

  try {
    if (flag === '--add-admin') {
      // Re-usable: just add an admin without re-creating tables
      await addAdmin();
    } else {
      // Full first-time setup
      await createDatabase();
      await createTables();
      console.log('\n--- Add initial admin ---');
      await addAdmin();
    }
  } catch (err) {
    console.error('Setup failed:', err.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();
