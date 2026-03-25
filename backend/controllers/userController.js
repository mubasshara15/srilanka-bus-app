// controllers/userController.js - Admin user management
const { pool } = require('../config/database');

/** GET /api/users - Admin only */
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 50, search } = req.query;
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const offset = (pageNum - 1) * limitNum;

    let whereClauses = [];
    let params = [];

    if (search) {
      whereClauses.push('(name LIKE ? OR email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const baseQuery = 'FROM users';
    const whereSQL = whereClauses.length ? ` WHERE ${whereClauses.join(' AND ')}` : '';

    const [countRows] = await pool.execute(`SELECT COUNT(*) AS total ${baseQuery}${whereSQL}`, params);
    const total = countRows[0].total;

    const [rows] = await pool.execute(
      `SELECT id, name, email, role, created_at, updated_at ${baseQuery}${whereSQL} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    res.json({ success: true, data: rows, total, page: pageNum, limit: limitNum });
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

module.exports = { getUsers };