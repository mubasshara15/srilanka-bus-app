const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/bookingController');

// GET ALL BOOKINGS
router.get('/', bookingController.getBookings);

// GET BOOKED SEATS FOR A SPECIFIC TIMETABLE
router.get('/seats/:timetableId', bookingController.getBookedSeats);

// GET SINGLE BOOKING
router.get('/:id', bookingController.getBookingById);

// CREATE BOOKING
router.post('/', bookingController.createBooking);

// CANCEL BOOKING
router.put('/:id/cancel', bookingController.cancelBooking);

module.exports = router;