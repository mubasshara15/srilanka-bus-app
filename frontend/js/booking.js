let selectedSeats = [];

async function loadSeatMap(timetableId) {
    try {
        const response = await fetch(`/api/bookings/seats/${timetableId}`);
        const result = await response.json();

        const bookedSeats = result.success ? result.data : [];
        const seatContainer = document.getElementById('seatMap');

        if (!seatContainer) return;

       const seats = [];

        let totalRows = 10; // default 40 seats

        const busType = document
            .getElementById('journeySummary')
            .textContent
            .toLowerCase();

        if (busType.includes('luxury')) {
            totalRows = 10; // 40 seats
        } else if (busType.includes('express')) {
            totalRows = 13; // 52 seats
        } else {
            totalRows = 15; // 60 seats
        }

        for (let row = 1; row <= totalRows; row++) {
            seats.push(`${row}A`);
            seats.push(`${row}B`);
            seats.push(`${row}C`);
            seats.push(`${row}D`);
        }

        let seatHTML = '';

        for (let row = 1; row <= totalRows; row++) {
            const rowSeats = [
                `${row}A`,
                `${row}B`,
                `${row}C`,
                `${row}D`
            ];

            seatHTML += `
                <div class="seat-row">
                    ${rowSeats.map((seat, index) => `
                        <div
                            class="seat ${bookedSeats.includes(seat) ? 'booked' : ''}"
                            data-seat="${seat}"
                        >
                            ${seat}
                        </div>

                        ${index === 1 ? '<div class="aisle"></div>' : ''}
                    `).join('')}
                </div>
            `;
        }

        seatContainer.innerHTML = seatHTML;

        document.querySelectorAll('.seat:not(.booked)').forEach(seatEl => {
            seatEl.addEventListener('click', () => {
            const passengerCount = parseInt(
                document.getElementById('passengerCount').value
            );

            const seatNo = seatEl.dataset.seat;

            if (selectedSeats.includes(seatNo)) {
                selectedSeats = selectedSeats.filter(s => s !== seatNo);
                seatEl.classList.remove('selected');
                return;
            }

            if (selectedSeats.length >= passengerCount) {
                alert(`Select only ${passengerCount} seat(s)`);
                return;
            }

            selectedSeats.push(seatNo);
            seatEl.classList.add('selected');
        });
    });

    } catch (error) {
        console.error('Seat map load failed:', error);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const timetableId = params.get('timetable');

    if (!timetableId) {
        alert('No timetable selected');
        window.location.href = '/pages/timetable.html';
        return;
    }

    try {
        const response = await fetch(`/api/timetables/${timetableId}`);
        const result = await response.json();

        if (!result.success) {
            alert('Failed to load journey');
            return;
        }

        const bus = result.data;

        document.getElementById('journeySummary').innerHTML = `
            <p><strong>Bus:</strong> ${bus.bus_number}</p>
            <p><strong>Route:</strong> ${bus.start_location} → ${bus.end_location}</p>
            <p><strong>Departure:</strong> ${bus.departure_time}</p>
            <p><strong>Arrival:</strong> ${bus.arrival_time}</p>
            <p><strong>Fare:</strong> LKR ${bus.fare.total}</p>
            <p><strong>Type:</strong> ${bus.bus_type}</p>
            <p><strong>Distance:</strong> ${bus.distance_km || 'N/A'} km</p>
        `;

        await loadSeatMap(timetableId);

        document
        .getElementById('passengerCount')
        .addEventListener('change', () => {
            selectedSeats = [];
            loadSeatMap(timetableId);
        });

        const bookingForm = document.getElementById('bookingForm');

        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const passengerCount = parseInt(
                document.getElementById('passengerCount').value
            );

            if (selectedSeats.length !== passengerCount) {
                alert(`Please select ${passengerCount} seat(s)`);
                return;
            }

            const paymentMethod = document.getElementById('payment').value;

                if (paymentMethod === 'Card Payment') {
                    const cardName = document.getElementById('cardName').value;
                    const cardNumber = document.getElementById('cardNumber').value;
                    const cardExpiry = document.getElementById('cardExpiry').value;
                    const cardCvv = document.getElementById('cardCvv').value;

                    if (!cardName || !cardNumber || !cardExpiry || !cardCvv) {
                        alert('Please complete card details');
                        return;
                    }
                }


                const bookingData = {
                    timetable_id: timetableId,
                    passenger_name: document.getElementById('name').value,
                    phone: document.getElementById('phone').value,
                    email: document.getElementById('email').value,
                    nic: document.getElementById('nic').value,
                    seat_number: selectedSeats.join(','),
                    passenger_count: document.getElementById('passengerCount').value,
                    payment_method: paymentMethod,
                    total_amount: bus.fare.total
                };

                const bookingResponse = await fetch('/api/bookings', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(bookingData)
                });

                const bookingResult = await bookingResponse.json();

                if (bookingResult.success) {
                    window.location.href =
                        `/pages/booking-confirmation.html?id=${bookingResult.booking_id}`;
                } else {
                    alert(bookingResult.message);
                }
            });

    } catch (error) {
        console.error(error);
    }


    window.togglePaymentFields = function () {
        const payment = document.getElementById('payment').value;
        const cardFields = document.getElementById('cardFields');

        if (payment === 'Card Payment') {
            cardFields.style.display = 'block';
        } else {
            cardFields.style.display = 'none';
        }
    };
});