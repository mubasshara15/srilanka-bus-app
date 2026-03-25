// routes/users.js
const express = require('express');
const router = express.Router();
const { getUsers } = require('../controllers/userController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/', authenticate, adminOnly, getUsers);

module.exports = router;