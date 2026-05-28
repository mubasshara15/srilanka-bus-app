// backend/routes/timetables.js
const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetableController');
const authMiddleware = require('../middleware/auth'); 

const authenticate = authMiddleware.authenticate || ((req, res, next) => next());
const adminOnly = authMiddleware.adminOnly || ((req, res, next) => next());

// ✅ PUBLIC ROUTE: Handles BOTH "Get All" and "Search"
router.get('/', timetableController.getTimetables);
router.get('/:id', timetableController.getTimetableById);

if (timetableController.getAnalytics) {
    router.get('/analytics/summary', timetableController.getAnalytics);
}

// 🔒 ADMIN ROUTES
router.post('/', authenticate, adminOnly, timetableController.createTimetable);
router.put('/:id', authenticate, adminOnly, timetableController.updateTimetable);
router.delete('/:id', authenticate, adminOnly, timetableController.deleteTimetable);

module.exports = router;