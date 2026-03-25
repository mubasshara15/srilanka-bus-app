// routes/timetables.js
const express = require('express');
const router = express.Router();
const {
  getAllTimetables, searchTimetables, getTimetableById,
  createTimetable, updateTimetable, deleteTimetable, getAnalytics
} = require('../controllers/timetableController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/search', searchTimetables);
router.get('/analytics/summary', getAnalytics);
router.get('/', getAllTimetables);
router.get('/:id', getTimetableById);
router.post('/', authenticate, adminOnly, createTimetable);
router.put('/:id', authenticate, adminOnly, updateTimetable);
router.delete('/:id', authenticate, adminOnly, deleteTimetable);

module.exports = router;
