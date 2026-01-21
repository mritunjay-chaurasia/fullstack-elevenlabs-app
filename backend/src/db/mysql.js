
const mysql = require('mysql2/promise');

// Basic sanity check to help diagnose missing env vars
const requiredEnv = ['DB_HOST', 'DB_USER', 'DB_PASS', 'DB_NAME'];
const missing = requiredEnv.filter((k) => !process.env[k]);
if (missing.length) {
  // Do not throw to allow the app to start and show health error; just warn clearly.
  console.warn(
    `MySQL config warning: missing env var(s): ${missing.join(', ')}. ` +
    `Set them in backend/.env or your environment.`
  );
}


const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = {
  pool,
};
