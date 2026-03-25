// routes/buses.js
const express = require('express');
const router = express.Router();
const { getAllBuses, getBusById, createBus, updateBus, deleteBus } = require('../controllers/busController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/', getAllBuses);
router.get('/:id', getBusById);
router.post('/', authenticate, adminOnly, createBus);
router.put('/:id', authenticate, adminOnly, updateBus);
router.delete('/:id', authenticate, adminOnly, deleteBus);

module.exports = router;
