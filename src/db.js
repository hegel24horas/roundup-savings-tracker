// Database connection module. Every route imports `db` from here.
// Owner: Hegel. Reviewer: Dennis.
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_FILE = process.env.DB_FILE || path.join(__dirname, '..', 'data', 'app.db');
const SCHEMA_FILE = path.join(__dirname, '..', 'db', 'schema.sql');
const SEED_FILE = path.join(__dirname, '..', 'db', 'seed.sql');

fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const isNewDb = !fs.existsSync(DB_FILE);

const db = new Database(DB_FILE);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables if they don't exist (safe to run every time).
db.exec(fs.readFileSync(SCHEMA_FILE, 'utf8'));

// First run only: load the fictional sample data.
if (isNewDb) {
  db.exec(fs.readFileSync(SEED_FILE, 'utf8'));
  console.log('New database created with sample data:', DB_FILE);
}

module.exports = { db, DB_FILE, SCHEMA_FILE, SEED_FILE };
