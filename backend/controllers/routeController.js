// controllers/routeController.js - CRUD for routes + search
const { pool } = require('../config/database');
const { getFareBreakdown, getFareRange } = require('../utils/fareCalculator');

/** GET /api/routes - Search routes by from/to or keyword */
const getAllRoutes = async (req, res) => {
  try {
    const { from, to, search } = req.query;
    let query = `SELECT r.*,
      (SELECT COUNT(*) FROM timetables t WHERE t.route_id = r.id AND t.is_active = 1) AS bus_count
      FROM routes r WHERE 1=1`;
    const params = [];

    if (from) {
      query += ' AND (r.start_location LIKE ? OR r.via LIKE ?)';
      params.push(`%${from}%`, `%${from}%`);
    }
    if (to) {
      query += ' AND (r.end_location LIKE ? OR r.via LIKE ?)';
      params.push(`%${to}%`, `%${to}%`);
    }
    if (search) {
      query += ' AND (r.start_location LIKE ? OR r.end_location LIKE ? OR r.route_number LIKE ? OR r.via LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    query += ' ORDER BY r.start_location';

    const [rows] = await pool.execute(query, params);

    if (rows.length === 0) {
      return res.json({ success: true, data: [], total: 0 });
    }

    // Efficiently fetch all bus types for the returned routes in one query to avoid N+1 problem
    const routeIds = rows.map(r => r.id);
    const [allBusTypes] = await pool.execute(
      `SELECT DISTINCT t.route_id, b.type, b.ac
       FROM timetables t
       JOIN buses b ON t.bus_id = b.id
       WHERE t.route_id IN (${routeIds.map(() => '?').join(',')}) AND t.is_active = 1`,
      routeIds
    );

    const routesWithFares = rows.map(route => {
      const busTypes = allBusTypes.filter(bt => bt.route_id === route.id);
      return {
        ...route,
        fareRange: getFareRange(route.distance_km, busTypes)
      };
    });

    res.json({ success: true, data: routesWithFares, total: routesWithFares.length });
  } catch (err) {
    console.error('Get routes error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch routes.' });
  }
};

/** GET /api/routes/locations - Distinct location names for autocomplete */
const getLocations = async (req, res) => {
  try {
    const { q } = req.query;
    let query = `
      SELECT DISTINCT location FROM (
        SELECT start_location AS location FROM routes
        UNION
        SELECT end_location AS location FROM routes
      ) locs
    `;
    const params = [];
    if (q) {
      query += ' WHERE location LIKE ?';
      params.push(`%${q}%`);
    }
    query += ' ORDER BY location LIMIT 20';

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, data: rows.map(r => r.location) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch locations.' });
  }
};

/** GET /api/routes/:id */
const getRouteById = async (req, res) => {
  try {
    const [route] = await pool.execute('SELECT * FROM routes WHERE id = ?', [req.params.id]);
    if (route.length === 0) return res.status(404).json({ success: false, message: 'Route not found.' });

    // Get stops
    const [stops] = await pool.execute(
      'SELECT * FROM stops WHERE route_id = ? ORDER BY stop_order',
      [req.params.id]
    );

    // Get timetables with bus info
    const [timetables] = await pool.execute(
      `SELECT t.*, b.bus_number, b.type, b.operator, b.ac 
       FROM timetables t 
       JOIN buses b ON t.bus_id = b.id 
       WHERE t.route_id = ? AND t.is_active = 1 
       ORDER BY t.departure_time`,
      [req.params.id]
    );

    // Add fare information to each timetable
    const timetablesWithFares = timetables.map(t => {
      const fareBreakdown = getFareBreakdown(
        route[0].distance_km,
        t.type,
        t.ac,
        t.departure_time
      );
      return {
        ...t,
        fare: fareBreakdown
      };
    });

    // Calculate fare range for the route - Deduplicate bus types by value
    const busTypeMap = new Map();
    timetables.forEach(t => {
      const key = `${t.type}-${t.ac}`;
      if (!busTypeMap.has(key)) {
        busTypeMap.set(key, { type: t.type, ac: t.ac });
      }
    });
    const availableBusTypes = Array.from(busTypeMap.values());
    const fareRange = getFareRange(route[0].distance_km, availableBusTypes);

    res.json({
      success: true,
      data: {
        ...route[0],
        stops,
        timetables: timetablesWithFares,
        fareRange
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch route.' });
  }
};

/** POST /api/routes - Admin only */
const createRoute = async (req, res) => {
  try {
    const { route_number, start_location, end_location, distance_km, via } = req.body;
    if (!start_location || !end_location) {
      return res.status(400).json({ success: false, message: 'Start and end locations are required.' });
    }

    const [result] = await pool.execute(
      'INSERT INTO routes (route_number, start_location, end_location, distance_km, via) VALUES (?, ?, ?, ?, ?)',
      [route_number || null, start_location, end_location, distance_km || null, via || null]
    );
    const [newRoute] = await pool.execute('SELECT * FROM routes WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Route created.', data: newRoute[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create route.' });
  }
};

/** PUT /api/routes/:id - Admin only */
const updateRoute = async (req, res) => {
  try {
    const { route_number, start_location, end_location, distance_km, via } = req.body;
    const [existing] = await pool.execute('SELECT id FROM routes WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Route not found.' });

    await pool.execute(
      'UPDATE routes SET route_number=?, start_location=?, end_location=?, distance_km=?, via=? WHERE id=?',
      [route_number, start_location, end_location, distance_km, via, req.params.id]
    );
    const [updated] = await pool.execute('SELECT * FROM routes WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Route updated.', data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update route.' });
  }
};

/** DELETE /api/routes/:id - Admin only */
const deleteRoute = async (req, res) => {
  try {
    const [existing] = await pool.execute('SELECT id FROM routes WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Route not found.' });

    await pool.execute('DELETE FROM routes WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Route deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete route.' });
  }
};

module.exports = { getAllRoutes, getLocations, getRouteById, createRoute, updateRoute, deleteRoute };
