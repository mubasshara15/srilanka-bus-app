document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const timetableId = params.get("id");

    if (!timetableId) {
        window.location.href = "/pages/timetable.html";
        return;
    }

    try {
        console.log("Loading bus ID:", timetableId);

        const response = await fetch(`/api/timetables/${timetableId}`);
        const result = await response.json();

        console.log("Bus details response:", result);

        const bus =
            result.data ||
            result.timetable ||
            result;

        if (!bus || !bus.bus_number) {
            throw new Error("Bus data missing");
        }

        document.getElementById("busTitle").textContent =
            `${bus.bus_number} Details`;

        document.getElementById("busInfo").innerHTML = `
            <div class="info-row">
                <span>Bus Number</span>
                <span>${bus.bus_number}</span>
            </div>

            <div class="info-row">
                <span>Operator</span>
                <span>${bus.operator || "N/A"}</span>
            </div>

            <div class="info-row">
                <span>Bus Type</span>
                <span>${bus.bus_type || "N/A"}</span>
            </div>

            <div class="info-row">
                <span>Route</span>
                <span>${bus.start_location} → ${bus.end_location}</span>
            </div>

            <div class="info-row">
                <span>Departure</span>
                <span>${bus.departure_time}</span>
            </div>

            <div class="info-row">
                <span>Arrival</span>
                <span>${bus.arrival_time}</span>
            </div>

            <div class="info-row">
                <span>Distance</span>
                <span>${bus.distance_km || "N/A"} km</span>
            </div>

            <div class="info-row">
                <span>Fare</span>
                <span>LKR ${bus.fare?.total || "0"}</span>
            </div>

            <div class="info-row">
                <span>Operating Days</span>
                <span>${bus.days_of_operation || "Daily"}</span>
            </div>
        `;

        renderStops(bus);
        initMap(bus);

        document.getElementById("bookBtn").onclick = () => {
            alert(`Booking started for ${bus.bus_number}`);
        };

    } catch (err) {
        console.error("Bus details error:", err);

        document.getElementById("busInfo").innerHTML = `
            <p style="color:white;">Failed to load bus details.</p>
        `;
    }
});

function renderStops(bus) {
    const stopsContainer = document.getElementById("busStops");

    const stopData = {
        "Colombo-Kandy": [
            "Colombo Central",
            "Kadawatha",
            "Warakapola",
            "Kegalle",
            "Peradeniya",
            "Kandy"
        ],
        "Colombo-Galle": [
            "Colombo Central",
            "Panadura",
            "Kalutara",
            "Bentota",
            "Hikkaduwa",
            "Galle"
        ],
        "Colombo-Kurunegala": [
            "Colombo Central",
            "Kiribathgoda",
            "Nittambuwa",
            "Alawwa",
            "Kurunegala"
        ]
    };

    const key = `${bus.start_location}-${bus.end_location}`;
    const stops = stopData[key] || [bus.start_location, bus.end_location];

    stopsContainer.innerHTML = stops.map(stop => `
        <div class="stop-item">${stop}</div>
    `).join("");
}

function initMap(bus) {
    if (typeof L === "undefined") return;

    const coords = {
        "Colombo-Kandy": [[6.9271,79.8612],[7.2906,80.6337]],
        "Colombo-Galle": [[6.9271,79.8612],[6.0535,80.2210]],
        "Colombo-Kurunegala": [[6.9271,79.8612],[7.4863,80.3647]]
    };

    const key = `${bus.start_location}-${bus.end_location}`;
    const points = coords[key];

    if (!points) return;

    const map = L.map("busRouteMap").setView(points[0], 7);

    L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        {
            attribution: "&copy; OpenStreetMap & CARTO"
        }
    ).addTo(map);

    L.polyline(points, {
        color: "#00c6ff",
        weight: 6
    }).addTo(map);

    L.marker(points[0]).addTo(map);
    L.marker(points[1]).addTo(map);

    map.fitBounds(points);
}