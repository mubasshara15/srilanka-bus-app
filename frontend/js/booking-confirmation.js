document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const bookingId = params.get('id');

    if (!bookingId) {
        window.location.href = '/pages/timetable.html';
        return;
    }

    try {
        const response = await fetch(`/api/bookings/${bookingId}`);
        const result = await response.json();

        if (!result.success) {
            alert('Booking not found');
            return;
        }

        const booking = result.data;

        document.getElementById('bookingDetails').innerHTML = `
            <div class="journey-card">
                <h2>Ticket Details</h2>

                <p><strong>Booking Reference:</strong> ${booking.booking_reference}</p>
                <p><strong>Passenger:</strong> ${booking.passenger_name}</p>
                <p><strong>Email:</strong> ${booking.email}</p>
                <p><strong>Phone:</strong> ${booking.phone}</p>
                <p><strong>Seat:</strong> ${booking.seat_number}</p>
                <p><strong>Payment:</strong> ${booking.payment_method}</p>
                <p><strong>Status:</strong> ${booking.booking_status}</p>
            </div>
        `;
    } catch (error) {
        console.error(error);
    }


    document
    .getElementById('downloadTicketBtn')
    .addEventListener('click', () => {
        const params = new URLSearchParams(window.location.search);
        const bookingId = params.get('id');

        window.open(`/api/tickets/${bookingId}/download`);
    });
});