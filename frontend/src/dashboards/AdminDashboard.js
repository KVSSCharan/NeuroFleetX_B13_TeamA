import React, { useState, useEffect, useCallback } from "react";
import { MapContainer, TileLayer, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Pie } from "react-chartjs-2";
import "chart.js/auto";
import axios from "axios";

/* ===================== STYLES ===================== */

const styles = {
  layout: {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "Segoe UI, sans-serif",
    background: "#f4f6f8",
  },

  aside: {
    width: "250px",
    background: "#0f172a",
    color: "#fff",
    padding: "20px",
  },

  menuItem: (active) => ({
    padding: "12px 16px",
    marginBottom: "10px",
    borderRadius: "8px",
    cursor: "pointer",
    background: active ? "#1e293b" : "transparent",
  }),

  main: {
    flex: 1,
    padding: "24px",
  },

  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#0f172a",
    color: "#fff",
    padding: "14px 20px",
    borderRadius: "10px",
    marginBottom: "20px",
  },

  card: {
    background: "#fff",
    padding: "20px",
    borderRadius: "14px",
    boxShadow: "0 6px 14px rgba(0,0,0,0.06)",
    marginBottom: "24px",
  },

  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
  },

  kpiCard: {
    background: "#fff",
    padding: "18px",
    borderRadius: "12px",
    textAlign: "center",
    boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
  },
};

/* ===================== COMPONENT ===================== */

const AdminDashboard = () => {

  const [vehicles, setVehicles] = useState([]);
  const [activeFeature, setActiveFeature] = useState("kpi");

  const getToken = () => localStorage.getItem("token");

  /* ===================== FETCH VEHICLES ===================== */

  const fetchVehicles = useCallback(async () => {

    try {

      const res = await axios.get(
        "http://localhost:8080/admin/vehicles",
        {
          headers: {
            Authorization: `Bearer ${getToken()}`
          }
        }
      );

      setVehicles(res.data);

    } catch (error) {

      console.error("Error fetching vehicles:", error.response || error);

    }

  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  /* ===================== KPI CALCULATIONS ===================== */

  const totalFleet = vehicles.length;

  const activeVehicles = vehicles.filter(
    (v) => v.status === "IN_USE"
  ).length;

  const availableVehicles = vehicles.filter(
    (v) => v.status === "AVAILABLE"
  ).length;

  const maintenanceVehicles = vehicles.filter(
    (v) => v.status === "MAINTENANCE"
  ).length;

  const kpis = {
    "Total Fleet": totalFleet,
    "Active Vehicles": activeVehicles,
    "Available Vehicles": availableVehicles,
    "Maintenance Vehicles": maintenanceVehicles,
  };

  /* ===================== PIE CHART ===================== */

  const fleetStatusData = {
    labels: ["Available", "In Use", "Maintenance"],
    datasets: [
      {
        data: [availableVehicles, activeVehicles, maintenanceVehicles],
        backgroundColor: ["#22c55e", "#2563eb", "#f97316"],
      },
    ],
  };

  /* ===================== HEATMAP ===================== */

  const heatmapData = vehicles
    .filter((v) => v.latitude && v.longitude)
    .map((v) => ({
      lat: Number(v.latitude),
      lng: Number(v.longitude),
      trips: Number(v.speed) || 5,
    }));

  const getHeatColor = (value) => {
    if (value > 50) return "#dc2626";
    if (value > 20) return "#f97316";
    return "#22c55e";
  };

  return (

    <div style={styles.layout}>

      {/* ASIDE */}

      <aside style={styles.aside}>

        <h3>👑 Admin Features</h3>

        <div
          style={styles.menuItem(activeFeature === "kpi")}
          onClick={() => setActiveFeature("kpi")}
        >
          📊 KPI Cards
        </div>

        <div
          style={styles.menuItem(activeFeature === "heatmap")}
          onClick={() => setActiveFeature("heatmap")}
        >
          🔥 Fleet Heatmap
        </div>

        <div
          style={styles.menuItem(activeFeature === "fleetStatus")}
          onClick={() => setActiveFeature("fleetStatus")}
        >
          🟢 Fleet Status Pie
        </div>

      </aside>

      {/* MAIN */}

      <main style={styles.main}>

        <div style={styles.topBar}>
          <h2>Admin Control Panel</h2>
        </div>

        {/* KPI CARDS */}

        {activeFeature === "kpi" && (

          <div style={styles.card}>

            <h2>Fleet KPI Overview</h2>

            <div style={styles.kpiGrid}>

              {Object.entries(kpis).map(([k, v]) => (

                <div key={k} style={styles.kpiCard}>
                  <h4>{k}</h4>
                  <p style={{ fontSize: "24px", fontWeight: "700" }}>
                    {v}
                  </p>
                </div>

              ))}

            </div>

          </div>

        )}

        {/* HEATMAP */}

        {activeFeature === "heatmap" && (

          <div style={styles.card}>

            <h2>Fleet Heat Map</h2>

            <MapContainer
              center={[12.9716, 77.5946]}
              zoom={12}
              style={{ height: "380px", borderRadius: "12px" }}
            >

              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {heatmapData.map((p, i) => {

                const color = getHeatColor(p.trips);

                return (

                  <Circle
                    key={i}
                    center={[p.lat, p.lng]}
                    radius={p.trips * 200}
                    pathOptions={{
                      color: color,
                      fillColor: color,
                      fillOpacity: 0.5,
                    }}
                  />

                );

              })}

            </MapContainer>

          </div>

        )}

        {/* PIE CHART */}

        {activeFeature === "fleetStatus" && (

          <div style={styles.card}>

            <h2>Fleet Status Distribution</h2>

            <Pie data={fleetStatusData} />

          </div>

        )}

      </main>

    </div>

  );

};

export default AdminDashboard;