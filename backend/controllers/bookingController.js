const { pool } = require('../config/database');

function generateBookingReference() {
    const random = Math.floor(1000 + Math.random() * 9000);
    return `SLB-${Date.now()}-${random}`;
}

// CREATE BOOKING
const createBooking = async (req, res) => {
    try {
        const {
            user_id,
            timetable_id,
            passenger_name,
            email,
            phone,
            nic,
            seat_number,
            passenger_count,
            payment_method,
            total_amount
        } = req.body;

        if (
            !timetable_id ||
            !passenger_name ||
            !email ||
            !phone ||
            !nic ||
            !seat_number ||
            !payment_method ||
            !total_amount
        ) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Prevent duplicate seat booking
        const seats = seat_number.split(',');

            for (const seat of seats) {
                const [existing] = await pool.execute(
                    `
                    SELECT id
                    FROM bookings
                    WHERE timetable_id = ?
                    AND FIND_IN_SET(?, seat_number)
                    AND booking_status != 'cancelled'
                    `,
                    [timetable_id, seat]
                );

                if (existing.length > 0) {
                    return res.status(400).json({
                        success: false,
                        message: `Seat ${seat} already booked`
                    });
                }
            }   

        const bookingReference = generateBookingReference();

        const [result] = await pool.execute(
            `
            INSERT INTO bookings (
                user_id,
                timetable_id,
                passenger_name,
                email,
                phone,
                nic,
                seat_number,
                passenger_count,
                payment_method,
                total_amount,
                booking_reference
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                user_id || null,
                timetable_id,
                passenger_name,
                email,
                phone,
                nic,
                seat_number,
                passenger_count || 1,
                payment_method,
                total_amount,
                bookingReference
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            booking_id: result.insertId,
            booking_reference: bookingReference
        });

    } catch (error) {
        console.error('Create Booking Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to create booking'
        });
    }
};

// GET ALL BOOKINGS
const getBookings = async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT 
                bk.*,
                t.departure_time,
                t.arrival_time,
                b.bus_number,
                b.type AS bus_type,
                r.start_location,
                r.end_location,
                r.route_number
            FROM bookings bk
            JOIN timetables t ON bk.timetable_id = t.id
            JOIN buses b ON t.bus_id = b.id
            JOIN routes r ON t.route_id = r.id
            ORDER BY bk.created_at DESC
        `);

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch bookings'
        });
    }
};

// GET SINGLE BOOKING
const getBookingById = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `
            SELECT *
            FROM bookings
            WHERE id = ?
            `,
            [req.params.id]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch booking'
        });
    }
};

// CANCEL BOOKING
const cancelBooking = async (req, res) => {
    try {
        const [existing] = await pool.execute(
            `
            SELECT id, booking_status
            FROM bookings
            WHERE id = ?
            `,
            [req.params.id]
        );

        if (!existing.length) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (existing[0].booking_status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking already cancelled'
            });
        }

        await pool.execute(
            `
            UPDATE bookings
            SET booking_status = 'cancelled'
            WHERE id = ?
            `,
            [req.params.id]
        );

        res.json({
            success: true,
            message: 'Booking cancelled successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Failed to cancel booking'
        });
    }
};

// GET BOOKED SEATS FOR A TIMETABLE
const getBookedSeats = async (req, res) => {
    try {
        const timetableId = req.params.timetableId;

        const [rows] = await pool.execute(
            `
            SELECT seat_number
            FROM bookings
            WHERE timetable_id = ?
            AND booking_status != 'cancelled'
            `,
            [timetableId]
        );

        res.json({
            success: true,
            data: rows.map(row => row.seat_number)
        });

    } catch (error) {
        console.error('Get Seats Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch booked seats'
        });
    }
};

module.exports = {
    createBooking,
    getBookings,
    getBookingById,
    cancelBooking,
    getBookedSeats
};