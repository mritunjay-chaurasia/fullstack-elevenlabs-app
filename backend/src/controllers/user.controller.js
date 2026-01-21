const { pool } = require('../db/mysql');
const { buildPagination } = require('../utils/pagination');
const { logActivity } = require('../services/supabase');

async function createUser(req, res, next) {
  try {
    const { name, email, role = 'user', status = 'active' } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ message: 'name and email are required' });
    }
    const { insertUser } = require('../models/user.model');
    const row = await insertUser({ name, email, role, status });
    await logActivity('user.create', { userId: row.id, email });
    res.status(201).json(row);
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already exists' });
    }
    next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const {
      search = '',
      role,
      status,
      page = '1',
      limit = '10',
    } = req.query || {};
    const { limitNum, offset, pageNum } = buildPagination(page, limit);
    const conditions = ['deleted_at IS NULL'];
    const params = [];
    if (search) {
      conditions.push('(name LIKE ? OR email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (role) {
      conditions.push('role = ?');
      params.push(role);
    }
    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    // Some MySQL configurations do not support placeholders for LIMIT/OFFSET reliably.
    // Safely inline numeric values (already sanitized via parseInt and bounds).
    const listSql = `SELECT * FROM users ${where} ORDER BY created_at DESC LIMIT ${offset}, ${limitNum}`;
    const countSql = `SELECT COUNT(*) as total FROM users ${where}`;
    const [rows] = await pool.execute(listSql, params);
    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0]?.total || 0;
    res.json({
      data: rows,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getUser(req, res, next) {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE id = ? AND deleted_at IS NULL',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { name, email, role, status } = req.body || {};
    if (!name && !email && !role && !status) {
      return res.status(400).json({ message: 'No fields to update' });
    }
    const fields = [];
    const params = [];
    if (name) {
      fields.push('name = ?');
      params.push(name);
    }
    if (email) {
      fields.push('email = ?');
      params.push(email);
    }
    if (role) {
      fields.push('role = ?');
      params.push(role);
    }
    if (status) {
      fields.push('status = ?');
      params.push(status);
    }
    fields.push('updated_at = CURRENT_TIMESTAMP');
    const sql = `UPDATE users SET ${fields.join(
      ', '
    )} WHERE id = ? AND deleted_at IS NULL`;
    params.push(id);
    const [result] = await pool.execute(sql, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    await logActivity('user.update', { userId: id, updates: req.body });
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already exists' });
    }
    next(err);
  }
}


async function softDeleteUser(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.execute(
      'UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id = ? AND deleted_at IS NULL',
      [id]
    );
    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ message: 'User not found or already deleted' });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createUser,
  listUsers,
  getUser,
  updateUser,
  softDeleteUser,
};
