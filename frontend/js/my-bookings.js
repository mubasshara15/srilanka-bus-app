document.addEventListener('DOMContentLoaded', async () => {
    const tableBody = document.getElementById('bookingsBody');

    try {
        const response = await fetch('/api/bookings');
        const result = await response.json();

        if (!result.success || !result.data.length) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No bookings found</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = result.data.map(booking => `
            <tr>
                <td>${booking.booking_reference}</td>
                <td>${booking.start_location} → ${booking.end_location}</td>
                <td>${booking.seat_number}</td>
                <td>LKR ${booking.total_amount}</td>
                <td>${booking.booking_status}</td>
                <td>
                    ${
                        booking.booking_status.charAt(0).toUpperCase() + booking.booking_status.slice(1)
                        ? `
                            <button
                                onclick="cancelBooking(${booking.id})"
                                style="
                                    background: linear-gradient(90deg,#2563eb,#06b6d4);
                                    border: none;
                                    width: 110px;
                                    height: 46px;
                                    border-radius: 14px;
                                    color: white;
                                    font-weight: 600;
                                    cursor: pointer;
                                    display: inline-flex;
                                    align-items: center;
                                    justify-content: center;
                                "
                            >
                                Cancel
                            </button>
                        `
                        : 'Cancelled'
                    }
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error(error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Failed to load bookings</td>
            </tr>
        `;
    }
});

async function cancelBooking(id) {
    if (!confirm('Cancel this booking?')) return;

    const response = await fetch(`/api/bookings/${id}/cancel`, {
        method: 'PUT'
    });

    const result = await response.json();

    if (result.success) {
        alert('Booking cancelled');
        location.reload();
    } else {
        alert(result.message);
    }
}