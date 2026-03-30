import React, { useEffect, useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function DriverDashboard() {

  const [vehicle, setVehicle] = useState(null);
  const [trip, setTrip] = useState(null);

  const [earnings, setEarnings] = useState(0);
  const [totalTrips, setTotalTrips] = useState(0);
  const [distanceCovered, setDistanceCovered] = useState(0);

  const [alerts, setAlerts] = useState([]);

  const token = localStorage.getItem("token");

  // 🔥 FETCH VEHICLE
  const fetchVehicle = async () => {
    try {
      const res = await axios.get("http://localhost:8080/driver/vehicle", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setVehicle(res.data);

      // Alerts
      const alertList = [];
      if (res.data.fuelLevel < 25) alertList.push("⛽ Low Fuel");
      if (res.data.status === "UNDER_MAINTENANCE") alertList.push("⚠ Maintenance Required");

      setAlerts(alertList);

    } catch {
      console.log("Vehicle fetch failed");
    }
  };

  // 🔥 FETCH CURRENT TRIP
  const fetchTrip = async () => {
    try {
      const res = await axios.get("http://localhost:8080/driver/trip/current", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setTrip(res.data);

    } catch {
      console.log("No active trip");
    }
  };

  useEffect(() => {
    fetchVehicle();
    fetchTrip();

    // Dummy KPIs (until backend analytics)
    setEarnings(1250 + Math.floor(Math.random() * 2000));
    setTotalTrips(5 + Math.floor(Math.random() * 10));
    setDistanceCovered(40 + Math.floor(Math.random() * 100));

  }, []);

  // 🔥 START TRIP
  const startTrip = async () => {
    try {
      const res = await axios.post(
        `http://localhost:8080/driver/trip/start/${trip.id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setTrip(res.data);
      alert("🚀 Trip Started");

    } catch (err) {
      console.error(err);
    }
  };

  // 🔥 END TRIP
  const endTrip = async () => {
    try {
      const res = await axios.post(
        `http://localhost:8080/driver/trip/end/${trip.id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("✅ Trip Completed");

      setTrip(null);
      fetchVehicle();

    } catch (err) {
      console.error(err);
    }
  };

  // 🔥 ROUTE
  const getRouteCoords = () => {
    if (!trip) return [];
    return [
      [trip.startLat, trip.startLng],
      [trip.endLat, trip.endLng]
    ];
  };

  return (
    <div style={container}>

      {/* SIDEBAR */}
      <div style={sidebar}>
        <h2>🚗 Driver Panel</h2>
      </div>

      {/* MAIN */}
      <div style={main}>

        {/* KPI CARDS */}
        <div style={kpiGrid}>
          <div style={kpiCard}>💰 Earnings <h2>₹ {earnings}</h2></div>
          <div style={kpiCard}>📦 Trips <h2>{totalTrips}</h2></div>
          <div style={kpiCard}>📍 Distance <h2>{distanceCovered} km</h2></div>
        </div>

        {/* ALERTS */}
        <div style={alertBox}>
          <h3>⚠ Alerts</h3>
          {alerts.length === 0 ? <p>No alerts</p> :
            alerts.map((a, i) => <p key={i}>{a}</p>)
          }
        </div>

        {/* VEHICLE */}
        {vehicle && (
          <div style={card}>
            <h3>🚘 My Vehicle</h3>
            <p>{vehicle.vehicleName}</p>
            <p>{vehicle.vehicleNumber}</p>
            <p>Status: {vehicle.status}</p>
            <p>Fuel: {vehicle.fuelLevel}%</p>
          </div>
        )}

        {/* CURRENT TRIP */}
        {trip ? (
          <div style={card}>
            <h3>📍 Current Trip</h3>

            <p>Status: {trip.status}</p>
            <p>Distance: {trip.distance} km</p>
            <p>ETA: {trip.eta}</p>

            {/* MAP */}
            <MapContainer
              center={[trip.startLat, trip.startLng]}
              zoom={13}
              style={{ height: "250px", marginTop: "10px" }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[trip.startLat, trip.startLng]} />
              <Marker position={[trip.endLat, trip.endLng]} />
              <Polyline positions={getRouteCoords()} />
            </MapContainer>

            {trip.status === "ASSIGNED" && (
              <button style={btn} onClick={startTrip}>Start Trip</button>
            )}

            {trip.status === "ONGOING" && (
              <button style={endBtn} onClick={endTrip}>End Trip</button>
            )}

          </div>
        ) : (
          <div style={card}>
            <h3>🟢 No Active Trips</h3>
            <p>Waiting for booking assignment...</p>
          </div>
        )}

      </div>
    </div>
  );
}

export default DriverDashboard;

/* 🔥 STYLES */

const container = { display: "flex", height: "100vh" };

const sidebar = {
  width: "220px",
  background: "#111",
  color: "white",
  padding: "20px"
};

const main = {
  flex: 1,
  padding: "30px",
  background: "#f4f6f9"
};

const kpiGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(3,1fr)",
  gap: "20px",
  marginBottom: "20px"
};

const kpiCard = {
  background: "white",
  padding: "20px",
  borderRadius: "10px",
  textAlign: "center"
};

const card = {
  background: "white",
  padding: "20px",
  borderRadius: "10px",
  marginTop: "20px"
};

const alertBox = {
  background: "#fff3cd",
  padding: "15px",
  borderRadius: "10px"
};

const btn = {
  background: "green",
  color: "white",
  padding: "10px",
  marginTop: "10px"
};

const endBtn = {
  background: "red",
  color: "white",
  padding: "10px",
  marginTop: "10px"
};