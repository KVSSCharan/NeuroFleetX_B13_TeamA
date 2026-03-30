import React, { useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Polyline } from "react-leaflet";
import "../styles/RouteMap.css";

const RouteMap = () => {

  const token = localStorage.getItem("token");

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [routes, setRoutes] = useState([]);

  const parseCoords = (value) => {

    const parts = value.split(",");

    if (parts.length !== 2) {
      return null;
    }

    return {
      lat: parseFloat(parts[0]),
      lng: parseFloat(parts[1])
    };
  };

  const fetchRoutes = async () => {

    const s = parseCoords(start);
    const e = parseCoords(end);

    if (!s || !e) {
      alert("Please enter coordinates like: 17.385,78.4867");
      return;
    }

    try {

      const res = await axios.post(
        "http://localhost:8080/api/routes/optimize",
        {
          startLat: s.lat,
          startLng: s.lng,
          endLat: e.lat,
          endLng: e.lng
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setRoutes(res.data);

    } catch (err) {
      console.error("Route optimization failed:", err);
    }
  };

  return (

    <div className="route-container">

      <div className="route-inputs">

        <input
          placeholder="Start (lat,lng)"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />

        <input
          placeholder="Destination (lat,lng)"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
        />

        <button onClick={fetchRoutes}>
          Optimize Route
        </button>

      </div>

      <MapContainer
        center={[17.385, 78.4867]}
        zoom={7}
        className="map"
      >

        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {routes.map((r, index) => (

          <Polyline
            key={index}
            positions={r.coordinates.map(c => [c[1], c[0]])}
            pathOptions={{
              color: index === 0 ? "green" : index === 1 ? "blue" : "gray",
              weight: index === 0 ? 6 : 4
            }}
          />

        ))}

      </MapContainer>

      <div className="route-info">

        {routes.map((r, i) => (

          <div key={i} className="route-card">

            <h4>
              {i === 0 ? "Best Route" : `Alternative ${i}`}
            </h4>

            <p>Distance: {r.distance.toFixed(2)} km</p>
            <p>ETA: {r.eta}</p>

          </div>

        ))}

      </div>

    </div>

  );
};

export default RouteMap;