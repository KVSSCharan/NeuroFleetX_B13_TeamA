import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function CustomerDashboard() {

  const [activeTab, setActiveTab] = useState("booking");
  const [vehicles, setVehicles] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropSuggestions, setDropSuggestions] = useState([]);

  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropCoords, setDropCoords] = useState(null);

  const [routeCoords, setRouteCoords] = useState([]);
  const [distance, setDistance] = useState(0);
  const [eta, setEta] = useState("");

  const [passengers] = useState(1);
  const [slot] = useState("");

  const [bookings, setBookings] = useState([]);

  const token = localStorage.getItem("token");

  // 🔥 FETCH VEHICLES
  const fetchVehicles = useCallback(async () => {
    const res = await axios.get("http://localhost:8080/customer/vehicles", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const dummy = Array.from({ length: 10 }, (_, i) => ({
      id: 100 + i,
      vehicleName: ["EV Car", "Bike", "Truck", "Van"][i % 4],
      vehicleType: ["CAR", "BIKE", "TRUCK", "VAN"][i % 4],
      fuelType: i % 2 ? "EV" : "Diesel",
      seats: (i % 4) + 2
    }));

    const enhanced = res.data.map(v => ({
      ...v,
      fuelType: Math.random() > 0.5 ? "EV" : "Petrol",
      seats: Math.floor(Math.random() * 5) + 2
    }));

    setRecommended(enhanced);
    setVehicles([...enhanced, ...dummy]);
    setFiltered([...enhanced, ...dummy]);

  }, [token]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  // 🔥 FILTERS
  const applyFilters = (type, fuel, seats) => {
    let data = vehicles;
    if (type) data = data.filter(v => v.vehicleType === type);
    if (fuel) data = data.filter(v => v.fuelType === fuel);
    if (seats) data = data.filter(v => v.seats >= seats);
    setFiltered(data);
  };

  // 🔥 SEARCH (FIXED CORS)
  const searchLocation = async (query, setSuggestions) => {
    if (!query || query.length < 3) return;

    try {
      const res = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: {
            q: query,
            format: "json"
          }
        }
      );

      setSuggestions(res.data);

    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  // 🔥 SELECT LOCATION
  const selectLocation = (place, type) => {
    const coords = {
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon)
    };

    if (type === "pickup") {
      setPickup(place.display_name);
      setPickupCoords(coords);
      setPickupSuggestions([]);
    } else {
      setDrop(place.display_name);
      setDropCoords(coords);
      setDropSuggestions([]);
    }
  };

  // 🔥 ROUTE
  const getRoute = useCallback(async (start, end) => {
    try {
      const res = await axios.post(
        "http://localhost:8080/api/routes/optimize",
        {
          startLat: start.lat,
          startLng: start.lng,
          endLat: end.lat,
          endLng: end.lng
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      console.log("ROUTE RESPONSE:", res.data);

      const route = res.data[0];

      if (!route || !route.coordinates || route.coordinates.length === 0) {
        console.error("Invalid route");
        return;
      }

      setDistance(route.distance);
      setEta(route.eta);

      // ✅ FIXED (NO REMAP)
      const smoothRoute = [];

for (let i = 0; i < route.coordinates.length - 1; i++) {
  const [lat1, lng1] = route.coordinates[i];
  const [lat2, lng2] = route.coordinates[i + 1];

  const steps = 15; // 🔥 increase for smoother curve

  for (let j = 0; j <= steps; j++) {
    const lat = lat1 + (lat2 - lat1) * (j / steps);
    const lng = lng1 + (lng2 - lng1) * (j / steps);
    smoothRoute.push([lat, lng]);
  }
}

      setRouteCoords(smoothRoute);

    } catch (err) {
      console.error("Route error:", err);
    }
  }, [token]);

  useEffect(() => {
    if (pickupCoords && dropCoords) {
      getRoute(pickupCoords, dropCoords);
    }
  }, [pickupCoords, dropCoords, getRoute]);

  // 🔥 BOOK
  const confirmBooking = () => {

    if (!pickupCoords || !dropCoords) {
      alert("Please select pickup & drop locations");
      return;
    }

    if (!distance || distance === 0) {
      alert("Route still loading... please wait");
      return;
    }

    const fare = Math.round(distance * 15);

    const newBooking = {
      vehicle: selectedVehicle.vehicleName,
      pickup,
      drop,
      passengers,
      distance,
      fare,
      eta,
      slot,
      status: "BOOKED",
      routeCoords
    };

    setBookings(prev => [...prev, newBooking]);

    alert(`✅ Booking Confirmed!
Vehicle: ${selectedVehicle.vehicleName}
Distance: ${distance.toFixed(2)} km
Fare: ₹${fare}
ETA: ${eta}`);

    setSelectedVehicle(null);
    setPickup("");
    setDrop("");
    setPickupCoords(null);
    setDropCoords(null);
    setRouteCoords([]);
    setDistance(0);
    setEta("");
  };

  const cancelTrip = (index) => {
    const updated = [...bookings];
    updated[index].status = "CANCELLED";
    setBookings(updated);
  };

  return (
    <div style={container}>

      <div style={sidebar}>
        <h3>🚗 Customer</h3>
        <button style={sideBtn} onClick={() => setActiveTab("booking")}>📘 Booking</button>
        <button style={sideBtn} onClick={() => setActiveTab("alerts")}>⚠ Alerts</button>
        <button style={sideBtn} onClick={() => setActiveTab("trips")}>📄 Trips</button>
      </div>

      <div style={main}>

        {activeTab === "booking" && (
          <>
            <h1>🚀 Smart Booking</h1>

            <div style={filters}>
              <select onChange={(e) => applyFilters(e.target.value, null, null)}>
                <option value="">Type</option>
                <option value="CAR">Car</option>
                <option value="BIKE">Bike</option>
                <option value="TRUCK">Truck</option>
                <option value="VAN">Van</option>
              </select>

              <select onChange={(e) => applyFilters(null, e.target.value, null)}>
                <option value="">Fuel</option>
                <option value="EV">EV</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
              </select>

              <select onChange={(e) => applyFilters(null, null, e.target.value)}>
                <option value="">Seats</option>
                <option value="2">2+</option>
                <option value="4">4+</option>
                <option value="6">6+</option>
              </select>
            </div>

            <h3>🤖 Recommended</h3>
            <div style={grid}>
              {recommended.map(v => (
                <div key={v.id} style={highlightCard}>
                  <h2>{v.vehicleName}</h2>
                  <p>{v.vehicleType} • {v.seats}</p>
                  <button style={btn} onClick={() => setSelectedVehicle(v)}>Book</button>
                </div>
              ))}
            </div>

            <h3>All Vehicles</h3>
            <div style={grid}>
              {filtered.map(v => (
                <div key={v.id} style={card}>
                  <h3>{v.vehicleName}</h3>
                  <p>{v.vehicleType} • {v.seats}</p>
                  <p>{v.fuelType}</p>
                  <button style={btn} onClick={() => setSelectedVehicle(v)}>Book</button>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === "alerts" && (
          <div style={grid}>
            {bookings.map((b, i) => (
              <div key={i} style={alertCard}>
                <h4>{b.vehicle}</h4>
                <p>Trip Scheduled</p>
                <b>ACTIVE</b>
              </div>
            ))}
          </div>
        )}

        {activeTab === "trips" && (
          <div style={grid}>
            {bookings.map((b, i) => (
              <div key={i} style={card}>
                <p>{b.pickup} → {b.drop}</p>
                <p>{b.distance.toFixed(2)} km</p>
                <p>₹ {b.fare}</p>
                <p>{b.eta}</p>
                <p>{b.status}</p>

                {b.routeCoords && (
                  <MapContainer center={b.routeCoords[0]} zoom={13} style={{ height: "150px" }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Polyline positions={b.routeCoords} />
                  </MapContainer>
                )}

                {b.status === "BOOKED" && (
                  <button style={cancelBtn} onClick={() => cancelTrip(i)}>Cancel</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedVehicle && (
        <div style={overlay}>
          <div style={modal}>

            <h2>{selectedVehicle.vehicleName}</h2>

            <input placeholder="Pickup" value={pickup}
              onChange={(e) => {
                setPickup(e.target.value);
                searchLocation(e.target.value, setPickupSuggestions);
              }} />
            {pickupSuggestions.map((s, i) => (
              <div key={i} onClick={() => selectLocation(s, "pickup")}>{s.display_name}</div>
            ))}

            <input placeholder="Drop" value={drop}
              onChange={(e) => {
                setDrop(e.target.value);
                searchLocation(e.target.value, setDropSuggestions);
              }} />
            {dropSuggestions.map((s, i) => (
              <div key={i} onClick={() => selectLocation(s, "drop")}>{s.display_name}</div>
            ))}

            <MapContainer center={[17.385, 78.4867]} zoom={13} style={{ height: "250px" }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {pickupCoords && <Marker position={pickupCoords} />}
              {dropCoords && <Marker position={dropCoords} />}
              {routeCoords.length > 0 && <Polyline positions={routeCoords} />}
            </MapContainer>

            <p>📍 {distance ? distance.toFixed(2) + " km" : "Calculating..."}</p>
            <p>⏱ {distance ? eta : "Calculating route..."}</p>
            <p>💰 ₹ {Math.round((distance || 0) * 15)}</p>

            <button style={btn} onClick={confirmBooking}>Confirm</button>
            <button style={cancelBtn} onClick={() => setSelectedVehicle(null)}>Close</button>

          </div>
        </div>
      )}

    </div>
  );
}

export default CustomerDashboard;

/* STYLES */

const container = { display: "flex", height: "100vh" };

const sidebar = {
  width: "220px",
  background: "#2c3e50",
  color: "white",
  padding: "20px"
};

const sideBtn = {
  width: "100%",
  padding: "10px",
  margin: "10px 0",
  background: "#34495e",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: "bold"
};

const main = { flex: 1, padding: "30px", background: "#f4f6f9" };

const filters = { display: "flex", gap: "10px", marginBottom: "20px" };

const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: "20px" };

const card = { background: "white", padding: "15px", borderRadius: "10px" };

const highlightCard = { ...card, border: "2px solid green" };

const alertCard = { ...card, textAlign: "center" };

const btn = { background: "black", color: "white", padding: "6px 10px" };

const cancelBtn = { background: "red", color: "white", padding: "6px" };

const overlay = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center"
};

const modal = {
  background: "white",
  padding: "20px",
  borderRadius: "10px",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  width: "320px"
};