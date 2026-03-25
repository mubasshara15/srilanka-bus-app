// controllers/busController.js - CRUD for buses
const { pool } = require('../config/database');

/** GET /api/buses - List all buses */
const getAllBuses = async (req, res) => {
  try {
    const { search, type } = req.query;
    let query = 'SELECT * FROM buses WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (bus_number LIKE ? OR operator LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }
    query += ' ORDER BY bus_number';

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    console.error('Get buses error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch buses.' });
  }
};

/** GET /api/buses/:id */
const getBusById = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM buses WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Bus not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch bus.' });
  }
};

/** POST /api/buses - Admin only */
const createBus = async (req, res) => {
  try {
    const { bus_number, type, operator, ac, capacity } = req.body;
    if (!bus_number) return res.status(400).json({ success: false, message: 'Bus number is required.' });

    const [result] = await pool.execute(
      'INSERT INTO buses (bus_number, type, operator, ac, capacity) VALUES (?, ?, ?, ?, ?)',
      [bus_number, type || 'normal', operator || null, ac || false, capacity || 50]
    );
    const [newBus] = await pool.execute('SELECT * FROM buses WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Bus created.', data: newBus[0] });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Bus number already exists.' });
    }
    res.status(500).json({ success: false, message: 'Failed to create bus.' });
  }
};

/** PUT /api/buses/:id - Admin only */
const updateBus = async (req, res) => {
  try {
    const { bus_number, type, operator, ac, capacity } = req.body;
    const [existing] = await pool.execute('SELECT id FROM buses WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Bus not found.' });

    await pool.execute(
      'UPDATE buses SET bus_number=?, type=?, operator=?, ac=?, capacity=? WHERE id=?',
      [bus_number, type, operator, ac, capacity, req.params.id]
    );
    const [updated] = await pool.execute('SELECT * FROM buses WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Bus updated.', data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update bus.' });
  }
};

/** DELETE /api/buses/:id - Admin only */
const deleteBus = async (req, res) => {
  try {
    const [existing] = await pool.execute('SELECT id FROM buses WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Bus not found.' });

    await pool.execute('DELETE FROM buses WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Bus deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete bus.' });
  }
};

module.exports = { getAllBuses, getBusById, createBus, updateBus, deleteBus };
