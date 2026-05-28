const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { pool } = require('../config/database');

const downloadTicket = async (req, res) => {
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
            WHERE bk.id = ?
        `, [req.params.id]);

        if (!rows.length) {
            return res.status(404).send('Booking not found');
        }

        const booking = rows[0];

        const qrText = `
SLBUS E-TICKET
Reference: ${booking.booking_reference}
Passenger: ${booking.passenger_name}
Route: ${booking.start_location} → ${booking.end_location}
Seat: ${booking.seat_number}
Fare: LKR ${booking.total_amount}
`;

        const qrImage = await QRCode.toDataURL(qrText);

        res.setHeader(
            'Content-Disposition',
            `attachment; filename=SLBus-Ticket-${booking.id}.pdf`
        );

        res.setHeader('Content-Type', 'application/pdf');

        const doc = new PDFDocument({
            size: 'A4',
            margin: 50
        });

        doc.pipe(res);

        // HEADER
        doc
            .roundedRect(40, 40, 515, 90, 12)
            .fill('#1d4ed8');

        doc
            .fillColor('white')
            .fontSize(28)
            .text('🚌 SLBus E-Ticket', 60, 72);

        doc
            .fontSize(12)
            .text('Smart Sri Lanka Travel', 62, 105);

        // Booking badge
        doc
            .roundedRect(380, 65, 150, 35, 10)
            .fill('#06b6d4');

        doc
            .fillColor('white')
            .fontSize(11)
            .text(
                booking.booking_reference,
                395,
                78
            );

        // Reset text color
        doc.fillColor('black');

        // PASSENGER SECTION
        doc
            .roundedRect(40, 160, 515, 120, 12)
            .stroke('#d1d5db');

        doc
            .fontSize(18)
            .text('Passenger Details', 60, 180);

        doc
            .fontSize(12)
            .text(`Name: ${booking.passenger_name}`, 60, 215)
            .text(`Email: ${booking.email}`, 60, 238)
            .text(`Phone: ${booking.phone}`, 60, 261);

        // JOURNEY SECTION
        doc
            .roundedRect(40, 310, 330, 220, 12)
            .stroke('#d1d5db');

        doc
            .fontSize(18)
            .text('Journey Details', 60, 330);

        doc
            .fontSize(12)
            .text(`Bus Number: ${booking.bus_number}`, 60, 370)
            .text(`Bus Type: ${booking.bus_type}`, 60, 395)
            .text(`Route No: ${booking.route_number}`, 60, 420)
            .text(
                `Route: ${booking.start_location} → ${booking.end_location}`,
                60,
                445,
                { width: 280 }
            )
            .text(`Departure: ${booking.departure_time}`, 60, 490)
            .text(`Arrival: ${booking.arrival_time}`, 60, 515);

        // PAYMENT SECTION
        doc
            .roundedRect(390, 310, 165, 220, 12)
            .stroke('#d1d5db');

        doc
            .fontSize(18)
            .text('Booking Info', 410, 330);

        doc
            .fontSize(12)
            .text(`Seat: ${booking.seat_number}`, 410, 380)
            .text(`Fare: LKR ${booking.total_amount}`, 410, 410)
            .text(`Payment: ${booking.payment_method}`, 410, 440)
            .text(`Status: ${booking.booking_status}`, 410, 470);

        // QR
        doc.image(
            Buffer.from(qrImage.split(',')[1], 'base64'),
            410,
            540,
            {
                fit: [120, 120]
            }
        );

        // FOOTER
        doc
            .fontSize(10)
            .fillColor('gray')
            .text(
                'Please arrive 15 minutes before departure. Show this ticket when boarding.',
                80,
                760,
                {
                    align: 'center',
                    width: 430
                }
            );

        doc.end();

    } catch (error) {
        console.error(error);
        res.status(500).send('Failed to generate ticket');
    }
};

module.exports = {
    downloadTicket
};