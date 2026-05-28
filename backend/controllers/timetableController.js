// controllers/timetableController.js
const { pool } = require('../config/database');
const { getFareBreakdown } = require('../utils/fareCalculator');

const getPeakStatus = (departureTime) => {
  if (!departureTime) return { isPeak: false, label: 'Off-Peak' };
  const [hours] = departureTime.split(':').map(Number);
  if ((hours >= 6 && hours <= 9) || (hours >= 16 && hours <= 19)) {
    return { isPeak: true, label: hours < 12 ? 'Morning Peak' : 'Evening Peak' };
  }
  return { isPeak: false, label: 'Off-Peak' };
};

/** GET /api/timetables - Smart Endpoint (Returns ALL or FILTERED) */
const getTimetables = async (req, res) => {
  try {
    const { from, to, date, bus_id } = req.query;
    
    let query = `
      SELECT t.*, b.bus_number, b.type AS bus_type, b.operator, b.ac,
             r.start_location, r.end_location, r.route_number, r.distance_km, r.via
      FROM timetables t
      JOIN buses b ON t.bus_id = b.id
      JOIN routes r ON t.route_id = r.id
      WHERE t.is_active = 1
    `;
    const params = [];

    // Apply Filters if they exist
    if (from) {
      query += ' AND (r.start_location LIKE ? OR r.via LIKE ?)';
      params.push(`%${from}%`, `%${from}%`);
    }
    if (to) {
      query += ' AND (r.end_location LIKE ? OR r.via LIKE ?)';
      params.push(`%${to}%`, `%${to}%`);
    }
    if (bus_id) {
      query += ' AND t.bus_id = ?';
      params.push(bus_id);
    }
    if (date) {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const d = new Date(date);
      const dayName = days[d.getDay()];
      query += ` AND FIND_IN_SET(?, t.days_of_operation) > 0`;
      params.push(dayName);
    }

    query += ' ORDER BY t.departure_time ASC';

    const [rows] = await pool.execute(query, params);

    const enriched = rows.map(row => ({
      ...row,
      peak: getPeakStatus(row.departure_time),
      duration_minutes: (() => {
        if (!row.departure_time || !row.arrival_time) return 0;
        const dep = row.departure_time.split(':').map(Number);
        const arr = row.arrival_time.split(':').map(Number);
        return (arr[0] * 60 + arr[1]) - (dep[0] * 60 + dep[1]);
      })(),
      fare: getFareBreakdown(row.distance_km, row.bus_type, row.ac, row.departure_time)
    }));

    res.json({ success: true, data: enriched, total: enriched.length });
  } catch (err) {
    console.error('Timetable Error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch timetables.' });
  }
};

/** GET /api/timetables/:id */
const getTimetableById = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT t.*, 
              b.bus_number, 
              b.type AS bus_type, 
              b.operator, 
              b.ac,
              r.start_location, 
              r.end_location, 
              r.route_number, 
              r.distance_km, 
              r.via
       FROM timetables t
       JOIN buses b ON t.bus_id = b.id
       JOIN routes r ON t.route_id = r.id
       WHERE t.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Not found.'
      });
    }

    const row = rows[0];

    const enriched = {
      ...row,

      peak: getPeakStatus(row.departure_time),

      duration_minutes: (() => {
        if (!row.departure_time || !row.arrival_time) return 0;

        const dep = row.departure_time.split(':').map(Number);
        const arr = row.arrival_time.split(':').map(Number);

        return (arr[0] * 60 + arr[1]) - (dep[0] * 60 + dep[1]);
      })(),

      fare: getFareBreakdown(
        row.distance_km,
        row.bus_type,
        row.ac,
        row.departure_time
      )
    };

    res.json({
      success: true,
      data: enriched
    });

  } catch (err) {
    console.error('Get timetable by ID error:', err);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch timetable.'
    });
  }
};

// --- ADMIN CRUD FUNCTIONS ---
const createTimetable = async (req, res) => { /* Your existing logic */ res.status(201).json({success:true}); };
const updateTimetable = async (req, res) => { /* Your existing logic */ res.json({success:true}); };
const deleteTimetable = async (req, res) => { /* Your existing logic */ res.json({success:true}); };
const getAnalytics = async (req, res) => { /* Your existing logic */ res.json({success:true}); };

module.exports = {
  getTimetables,
  getTimetableById,
  createTimetable,
  updateTimetable,
  deleteTimetable,
  getAnalytics
};