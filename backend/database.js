const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./oralvis.db');

db.serialize(() => {
  // Create tables
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patientName TEXT,
    patientId TEXT,
    scanType TEXT,
    region TEXT,
    imageUrl TEXT,
    uploadDate TEXT
  )`);

  // Default users
  const technicianPassword = bcrypt.hashSync('tech123', 10);
  const dentistPassword = bcrypt.hashSync('dent123', 10);

  db.run(
    `INSERT OR IGNORE INTO users (email, password, role) VALUES 
      ('technician@example.com', ?, 'Technician'),
      ('dentist@example.com', ?, 'Dentist')`,
    [technicianPassword, dentistPassword]
  );
});

module.exports = db;
