// routes/routes.js
const express = require('express');
const router = express.Router();
const { getAllRoutes, getLocations, getRouteById, createRoute, updateRoute, deleteRoute } = require('../controllers/routeController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/locations', getLocations);
router.get('/', getAllRoutes);
router.get('/:id', getRouteById);
router.post('/', authenticate, adminOnly, createRoute);
router.put('/:id', authenticate, adminOnly, updateRoute);
router.delete('/:id', authenticate, adminOnly, deleteRoute);

module.exports = router;
