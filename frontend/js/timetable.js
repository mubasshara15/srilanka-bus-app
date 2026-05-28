document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const routeId = params.get("route");
    const from = params.get("from");
    const to = params.get("to");

    const tableBody = document.getElementById("timetableBody");
    const heading = document.querySelector(".section-title");

    if (!tableBody) return;

    try {
        let apiUrl = "/api/timetables";

        if (from || to) {
            apiUrl += `?from=${encodeURIComponent(from || '')}&to=${encodeURIComponent(to || '')}`;
        }

        const response = await fetch(apiUrl);
        const result = await response.json();

        if (!result.success || !result.data.length) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">No buses available</td>
                </tr>
            `;
            return;
        }

        let buses = result.data;

        // Filter when route selected
        if (routeId) {
            buses = buses.filter(bus => bus.route_id == routeId);

            if (buses.length > 0 && heading) {
                heading.textContent =
                    `${buses[0].start_location} → ${buses[0].end_location} Buses`;
            }
        } else {
            if (heading) {
                heading.textContent = "Available Buses";
            }
        }

        renderBuses(buses);

    } catch (error) {
        console.error(error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Failed to load buses</td>
            </tr>
        `;
    }
});

function renderBuses(buses) {
    const tableBody = document.getElementById("timetableBody");

    if (!buses.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">No buses found for this route</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = buses.map(bus => `
        <tr>
            <td>
                <a href="/pages/bus-details.html?id=${bus.id}" class="bus-link">
                    ${bus.bus_number}
                </a>
            </td>
            <td>${bus.start_location} → ${bus.end_location}</td>
            <td>${bus.departure_time}</td>
            <td>${bus.arrival_time}</td>
            <td>${bus.bus_type}</td>
            <td>LKR ${bus.fare.total}</td>
            <td>40</td>
            <td>
                <button class="btn btn-primary"
                    onclick="bookBus(${bus.id})">
                    Book
                </button>
            </td>
        </tr>
    `).join("");
}

function bookBus(timetableId) {
    window.location.href =
        `/pages/booking.html?timetable=${timetableId}`;
}