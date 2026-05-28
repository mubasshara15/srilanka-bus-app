// controllers/favoriteController.js - Save and manage favorite routes
const { pool } = require('../config/database');

/** GET /api/favorites - Get user's favorites */
const getFavorites = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT f.id, f.created_at, r.id AS route_id, r.route_number, 
              r.start_location, r.end_location, r.distance_km, r.via,
              (SELECT COUNT(*) FROM timetables t WHERE t.route_id = r.id AND t.is_active = 1) AS bus_count
       FROM favorites f
       JOIN routes r ON f.route_id = r.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch favorites.' });
  }
};

/** POST /api/favorites - Add favorite */
const addFavorite = async (req, res) => {
  try {
    const { route_id } = req.body;
    if (!route_id) return res.status(400).json({ success: false, message: 'route_id is required.' });

    const [route] = await pool.execute('SELECT id FROM routes WHERE id = ?', [route_id]);
    if (route.length === 0) return res.status(404).json({ success: false, message: 'Route not found.' });

    await pool.execute(
      'INSERT IGNORE INTO favorites (user_id, route_id) VALUES (?, ?)',
      [req.user.id, route_id]
    );
    res.status(201).json({ success: true, message: 'Route saved to favorites.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add favorite.' });
  }
};

/** DELETE /api/favorites/:route_id - Remove favorite */
const removeFavorite = async (req, res) => {
  try {
    await pool.execute(
      'DELETE FROM favorites WHERE user_id = ? AND route_id = ?',
      [req.user.id, req.params.route_id]
    );
    res.json({ success: true, message: 'Removed from favorites.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to remove favorite.' });
  }
};

/** GET /api/favorites/check/:route_id - Check if route is favorited */
const checkFavorite = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id FROM favorites WHERE user_id = ? AND route_id = ?',
      [req.user.id, req.params.route_id]
    );
    res.json({ success: true, isFavorited: rows.length > 0 });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to check favorite.' });
  }
};

// Export all functions correctly ONCE
module.exports = { getFavorites, addFavorite, removeFavorite, checkFavorite };