// routes/favorites.js
const express = require('express');
const router = express.Router();
const { getFavorites, addFavorite, removeFavorite, checkFavorite } = require('../controllers/favoriteController');
const { authenticate } = require('../middleware/auth');

// Apply authentication to all routes in this file
router.use(authenticate); 

router.get('/', getFavorites);
router.post('/', addFavorite);
router.get('/check/:route_id', checkFavorite);
router.delete('/:route_id', removeFavorite);

module.exports = router;