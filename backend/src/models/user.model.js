const { pool } = require('../db/mysql');

/**
 * Insert a new user record and return the inserted row.
 * Enforces default values at the DB level consistent with schema.
 */
async function insertUser({ name, email, role = 'user', status = 'active' }) {
  const sql =
    'INSERT INTO users (name, email, role, status) VALUES (?, ?, ?, ?)';
  const params = [name, email, role, status];
  const [result] = await pool.execute(sql, params);
  const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [
    result.insertId,
  ]);
  return rows[0];
}

module.exports = {
  insertUser,
};

