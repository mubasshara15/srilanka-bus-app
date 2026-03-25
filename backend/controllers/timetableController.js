// controllers/timetableController.js - Timetable CRUD + peak time prediction
const { pool } = require('../config/database');

/**
 * Basic peak hour detection logic
 * Peak hours: 6-9 AM (morning), 4-7 PM (evening)
 */
const getPeakStatus = (departureTime) => {
  const [hours] = departureTime.split(':').map(Number);
  if ((hours >= 6 && hours <= 9) || (hours >= 16 && hours <= 19)) {
    return { isPeak: true, label: hours < 12 ? 'Morning Peak' : 'Evening Peak' };
  }
  return { isPeak: false, label: 'Off-Peak' };
};

/** GET /api/timetables - All timetables with filters */
const getAllTimetables = async (req, res) => {
  try {
    const { route_id, bus_id, from_time, to_time } = req.query;
    let query = `
      SELECT t.*, b.bus_number, b.type AS bus_type, b.operator, b.ac,
             r.start_location, r.end_location, r.route_number, r.distance_km
      FROM timetables t
      JOIN buses b ON t.bus_id = b.id
      JOIN routes r ON t.route_id = r.id
      WHERE t.is_active = 1
    `;
    const params = [];

    if (route_id) { query += ' AND t.route_id = ?'; params.push(route_id); }
    if (bus_id) { query += ' AND t.bus_id = ?'; params.push(bus_id); }
    if (from_time) { query += ' AND t.departure_time >= ?'; params.push(from_time); }
    if (to_time) { query += ' AND t.departure_time <= ?'; params.push(to_time); }
    query += ' ORDER BY t.departure_time';

    const [rows] = await pool.execute(query, params);

    // Attach peak info
    const enriched = rows.map(row => ({
      ...row,
      peak: getPeakStatus(row.departure_time),
      duration_minutes: (() => {
        const dep = row.departure_time.split(':').map(Number);
        const arr = row.arrival_time.split(':').map(Number);
        return (arr[0] * 60 + arr[1]) - (dep[0] * 60 + dep[1]);
      })(),
    }));

    res.json({ success: true, data: enriched, total: enriched.length });
  } catch (err) {
    console.error('Timetable error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch timetables.' });
  }
};

/** GET /api/timetables/search - Search by from/to locations */
const searchTimetables = async (req, res) => {
  try {
    const { from, to, date } = req.query;
    if (!from || !to) {
      return res.status(400).json({ success: false, message: 'From and To locations are required.' });
    }

    // Determine day of week for filtering
    let dayFilter = '';
    if (date) {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const d = new Date(date);
      const dayName = days[d.getDay()];
      dayFilter = `AND FIND_IN_SET('${dayName}', t.days_of_operation) > 0`;
    }

    const query = `
      SELECT t.*, b.bus_number, b.type AS bus_type, b.operator, b.ac,
             r.start_location, r.end_location, r.route_number, r.distance_km, r.via
      FROM timetables t
      JOIN buses b ON t.bus_id = b.id
      JOIN routes r ON t.route_id = r.id
      WHERE t.is_active = 1
        AND (r.start_location LIKE ? OR r.via LIKE ?)
        AND (r.end_location LIKE ? OR r.via LIKE ?)
        ${dayFilter}
      ORDER BY t.departure_time
    `;

    const [rows] = await pool.execute(query, [
      `%${from}%`, `%${from}%`,
      `%${to}%`, `%${to}%`,
    ]);

    const enriched = rows.map(row => ({
      ...row,
      peak: getPeakStatus(row.departure_time),
      duration_minutes: (() => {
        const dep = row.departure_time.split(':').map(Number);
        const arr = row.arrival_time.split(':').map(Number);
        return (arr[0] * 60 + arr[1]) - (dep[0] * 60 + dep[1]);
      })(),
    }));

    res.json({ success: true, data: enriched, total: enriched.length, from, to });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ success: false, message: 'Search failed.' });
  }
};

/** GET /api/timetables/:id */
const getTimetableById = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT t.*, b.bus_number, b.type AS bus_type, b.operator, b.ac,
              r.start_location, r.end_location, r.route_number, r.distance_km, r.via
       FROM timetables t
       JOIN buses b ON t.bus_id = b.id
       JOIN routes r ON t.route_id = r.id
       WHERE t.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Timetable not found.' });
    res.json({ success: true, data: { ...rows[0], peak: getPeakStatus(rows[0].departure_time) } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch timetable.' });
  }
};

/** POST /api/timetables - Admin only */
const createTimetable = async (req, res) => {
  try {
    const { bus_id, route_id, departure_time, arrival_time, days_of_operation } = req.body;
    if (!bus_id || !route_id || !departure_time || !arrival_time) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    const [result] = await pool.execute(
      'INSERT INTO timetables (bus_id, route_id, departure_time, arrival_time, days_of_operation) VALUES (?, ?, ?, ?, ?)',
      [bus_id, route_id, departure_time, arrival_time, days_of_operation || 'Mon,Tue,Wed,Thu,Fri,Sat,Sun']
    );
    res.status(201).json({ success: true, message: 'Timetable created.', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create timetable.' });
  }
};

/** PUT /api/timetables/:id - Admin only */
const updateTimetable = async (req, res) => {
  try {
    const { bus_id, route_id, departure_time, arrival_time, days_of_operation, is_active } = req.body;
    await pool.execute(
      'UPDATE timetables SET bus_id=?, route_id=?, departure_time=?, arrival_time=?, days_of_operation=?, is_active=? WHERE id=?',
      [bus_id, route_id, departure_time, arrival_time, days_of_operation, is_active ?? 1, req.params.id]
    );
    res.json({ success: true, message: 'Timetable updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update timetable.' });
  }
};

/** DELETE /api/timetables/:id - Admin only */
const deleteTimetable = async (req, res) => {
  try {
    await pool.execute('DELETE FROM timetables WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Timetable deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete timetable.' });
  }
};

/** GET /api/timetables/analytics/summary - Dashboard stats */
const getAnalytics = async (req, res) => {
  try {
    const [[{ total_buses }]] = await pool.execute('SELECT COUNT(*) AS total_buses FROM buses');
    const [[{ total_routes }]] = await pool.execute('SELECT COUNT(*) AS total_routes FROM routes');
    const [[{ total_timetables }]] = await pool.execute('SELECT COUNT(*) AS total_timetables FROM timetables WHERE is_active = 1');
    const [[{ total_users }]] = await pool.execute('SELECT COUNT(*) AS total_users FROM users WHERE role = "user"');

    // Buses by type
    const [byType] = await pool.execute('SELECT type, COUNT(*) AS count FROM buses GROUP BY type');

    // Routes by popularity (most timetable entries)
    const [popularRoutes] = await pool.execute(`
      SELECT r.start_location, r.end_location, COUNT(t.id) AS schedule_count
      FROM routes r LEFT JOIN timetables t ON r.id = t.route_id
      GROUP BY r.id ORDER BY schedule_count DESC LIMIT 5
    `);

    // Peak hour distribution
    const [peakDist] = await pool.execute(`
      SELECT 
        CASE 
          WHEN HOUR(departure_time) BETWEEN 6 AND 9 THEN 'Morning Peak (6-9AM)'
          WHEN HOUR(departure_time) BETWEEN 16 AND 19 THEN 'Evening Peak (4-7PM)'
          ELSE 'Off-Peak'
        END AS period,
        COUNT(*) AS count
      FROM timetables WHERE is_active = 1
      GROUP BY period
    `);

    res.json({
      success: true,
      data: {
        summary: { total_buses, total_routes, total_timetables, total_users },
        buses_by_type: byType,
        popular_routes: popularRoutes,
        peak_distribution: peakDist,
      },
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
};

module.exports = {
  getAllTimetables, searchTimetables, getTimetableById,
  createTimetable, updateTimetable, deleteTimetable, getAnalytics
};
