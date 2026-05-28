const express = require('express');
const router = express.Router();

const ticketController = require('../controllers/ticketController');

router.get('/:id/download', ticketController.downloadTicket);

module.exports = router;