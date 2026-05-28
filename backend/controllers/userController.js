// controllers/userController.js
const { pool } = require('../config/database');

/**
 * GET /api/users
 * Admin only - list users with pagination + search
 */
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 50, search = '' } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const offset = (pageNum - 1) * limitNum;

    let whereSQL = '';
    let params = [];

    if (search.trim()) {
      whereSQL = `WHERE name LIKE ? OR email LIKE ?`;
      params.push(`%${search}%`, `%${search}%`);
    }

    // Total count
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM users ${whereSQL}`,
      params
    );

    const total = countRows[0].total;

    // User list
    const query = `
      SELECT
        id,
        name,
        email,
        role,
        created_at
      FROM users
      ${whereSQL}
      ORDER BY created_at DESC
      LIMIT ${limitNum}
      OFFSET ${offset}
    `;

    const [rows] = await pool.execute(query, params);

    res.json({
      success: true,
      data: rows,
      total,
      page: pageNum,
      limit: limitNum
    });

  } catch (err) {
    console.error('Get users error:', err);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

/**
 * PUT /api/users/:id
 * Admin only - update user
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name is required'
      });
    }

    // Prevent invalid role
    if (role && !['admin', 'user'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    // Check user exists
    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (role) {
      await pool.execute(
        'UPDATE users SET name = ?, role = ? WHERE id = ?',
        [name.trim(), role, id]
      );
    } else {
      await pool.execute(
        'UPDATE users SET name = ? WHERE id = ?',
        [name.trim(), id]
      );
    }

    res.json({
      success: true,
      message: 'User updated successfully'
    });

  } catch (err) {
    console.error('Update user error:', err);

    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
};

/**
 * DELETE /api/users/:id
 * Admin only - delete user
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check user exists
    const [existing] = await pool.execute(
      'SELECT id, role FROM users WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent deleting admin
    if (existing[0].role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin account cannot be deleted'
      });
    }

    await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (err) {
    console.error('Delete user error:', err);

    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

module.exports = {
  getUsers,
  updateUser,
  deleteUser
};