document.addEventListener("DOMContentLoaded", async () => {
    console.log("Routes page loaded");

    const routesContainer = document.getElementById("routesContainer");
    const mapElement = document.getElementById("routesMap");

    if (!routesContainer || !mapElement) {
        console.error("Routes elements missing");
        return;
    }

    // Initialize Sri Lanka map
    const map = L.map("routesMap").setView([7.8731, 80.7718], 7);

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: "&copy; OpenStreetMap contributors & CARTO",
        subdomains: "abcd",
        maxZoom: 20
    }).addTo(map);

    // Demo route coordinates
    const routeCoordinates = {
        "Colombo-Kandy": [[6.9271, 79.8612], [7.2906, 80.6337]],
        "Colombo-Galle": [[6.9271, 79.8612], [6.0535, 80.2210]],
        "Colombo-Jaffna": [[6.9271, 79.8612], [9.6615, 80.0255]],
        "Kandy-Nuwara Eliya": [[7.2906, 80.6337], [6.9497, 80.7891]]
    };

    try {
        const response = await fetch("http://localhost:5000/api/routes");
        const result = await response.json();

        if (!result.success || !result.data || result.data.length === 0) {
            routesContainer.innerHTML = `
                <div class="empty-state">
                    <h3>No routes available</h3>
                </div>
            `;
            return;
        }

        routesContainer.innerHTML = "";

        result.data.forEach(route => {
            const routeKey = `${route.start_location}-${route.end_location}`;
            const coords = routeCoordinates[routeKey];

            const card = document.createElement("div");
            card.className = "route-card";

            card.innerHTML = `
                <div class="route-header">
                    <h3>${route.start_location} → ${route.end_location}</h3>
                    <span class="route-number">#${route.route_number}</span>
                </div>

                <div class="route-details">
                    <p><strong>Buses Available:</strong> ${route.bus_count}</p>
                    <p><strong>Distance:</strong> ${route.distance_km || "N/A"} km</p>
                    <p><strong>Via:</strong> ${route.via || "Direct Route"}</p>
                </div>

                <button class="btn btn-primary"
                    onclick="window.location.href='/pages/timetable.html?route=${route.id}'">
                    View Buses
                </button>
            `;

            routesContainer.appendChild(card);

            if (coords) {
                const polyline = L.polyline(coords, {
                    color: "#00c6ff",
                    weight: 5
                }).addTo(map);

                L.marker(coords[0])
                    .addTo(map)
                    .bindPopup(`${route.start_location}`);

                L.marker(coords[1])
                    .addTo(map)
                    .bindPopup(`${route.end_location}`);
            }
        });

    } catch (error) {
        console.error("Routes loading error:", error);

        routesContainer.innerHTML = `
            <div class="empty-state">
                <h3>Failed to load routes</h3>
            </div>
        `;
    }
});