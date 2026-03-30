import React, { useState } from "react";
import AddVehicleAssignDriver from "./fleetManager/AddVehicleAssignDriver";
import ManageVehicles from "./fleetManager/ManageVehicles";
import ViewFleet from "./fleetManager/ViewFleet";
import FleetProfile from "./fleetManager/FleetProfile";

function FleetManagerDashboard() {

  const [activeTab, setActiveTab] = useState("add");

  const logout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const renderContent = () => {

    switch (activeTab) {

      case "add":
        return <AddVehicleAssignDriver />;

      case "manage":
        return <ManageVehicles />;

      case "fleet":
        return <ViewFleet />;

      case "profile":
        return <FleetProfile />;

      default:
        return <AddVehicleAssignDriver />;
    }
  };

  return (

    <div style={pageStyle}>

      {/* NAVBAR */}

      <div style={navbarStyle}>

        <h2
          style={titleStyle}
          onClick={() => setActiveTab("add")}
        >
          🚛 Fleet Manager
        </h2>

        <span style={logoutStyle} onClick={logout}>
          Logout
        </span>

      </div>


      {/* MENU TABS */}

      <div style={menuContainer}>

        <span style={menuStyle(activeTab === "add")} onClick={() => setActiveTab("add")}>
          🚗 Add Vehicle
        </span>

        <span style={menuStyle(activeTab === "manage")} onClick={() => setActiveTab("manage")}>
          🛠 Manage Vehicles
        </span>

        <span style={menuStyle(activeTab === "fleet")} onClick={() => setActiveTab("fleet")}>
          📊 View Fleet
        </span>

        <span style={menuStyle(activeTab === "profile")} onClick={() => setActiveTab("profile")}>
          👤 Profile
        </span>

      </div>


      {/* CONTENT CARD */}

      <div style={contentCard}>
        {renderContent()}
      </div>

    </div>

  );
}


/* PAGE BACKGROUND */

const pageStyle = {
  minHeight: "100vh",
  background: "linear-gradient(135deg,#eef2ff,#f8fafc)",
  fontFamily: "Segoe UI, sans-serif"
};


/* NAVBAR */

const navbarStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "18px 40px",
  background: "linear-gradient(90deg,#4f46e5,#6366f1)",
  color: "white",
  boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
};

const titleStyle = {
  cursor: "pointer",
  fontWeight: "600",
  letterSpacing: "0.5px"
};

const logoutStyle = {
  cursor: "pointer",
  background: "white",
  color: "#4f46e5",
  padding: "6px 14px",
  borderRadius: "6px",
  fontWeight: "600"
};


/* MENU */

const menuContainer = {
  display: "flex",
  justifyContent: "center",
  gap: "40px",
  padding: "20px",
  fontSize: "16px",
  marginTop: "10px"
};

const menuStyle = (active) => ({
  cursor: "pointer",
  padding: "8px 14px",
  borderRadius: "6px",
  background: active ? "#4f46e5" : "transparent",
  color: active ? "white" : "#333",
  fontWeight: active ? "600" : "500",
  transition: "all 0.2s ease"
});


/* CONTENT CARD */

const contentCard = {
  maxWidth: "1100px",
  margin: "30px auto",
  background: "white",
  borderRadius: "12px",
  padding: "40px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.08)"
};


export default FleetManagerDashboard;