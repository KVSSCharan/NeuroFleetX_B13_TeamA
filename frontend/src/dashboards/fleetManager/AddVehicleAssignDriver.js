import React, { useEffect, useState } from "react";

function AddVehicleAssignDriver() {

  const [drivers, setDrivers] = useState([]);

  const [vehicleName, setVehicleName] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [modelYear, setModelYear] = useState("");
  const [millage, setMillage] = useState("");
  const [driverLicense, setDriverLicense] = useState("");
  const [driverName, setDriverName] = useState("");

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {

    try {

      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:8080/fleet/vehicles/drivers", {
        headers: {
          "Authorization": "Bearer " + token
        }
      });

      const data = await res.json();

      setDrivers(data);

    } catch (error) {

      console.error("Driver fetch failed");

    }

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    const token = localStorage.getItem("token");

    const payload = {
      vehicleName,
      vehicleNumber,
      vehicleType,
      modelYear: parseInt(modelYear),
      millage: parseFloat(millage),
      driverName,
      driverLicense,
      status: "AVAILABLE",
      fuelLevel: 0,
      location: "",
      latitude: 0,
      longitude: 0
    };

    try {

      const res = await fetch("http://localhost:8080/fleet/vehicles", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },

        body: JSON.stringify(payload)

      });

      if (!res.ok) {
        throw new Error("Vehicle creation failed");
      }

      alert("Vehicle added successfully 🚗");

      setVehicleName("");
      setVehicleNumber("");
      setVehicleType("");
      setModelYear("");
      setMillage("");
      setDriverLicense("");
      setDriverName("");

    } catch {

      alert("Failed to add vehicle");

    }
  };

  const handleDriverSelect = (e) => {

    const selected = e.target.value;

    if (!selected) return;

    const parts = selected.split("|");

    setDriverName(parts[0]);
    setDriverLicense(parts[1]);

  };

  return (

    <div>

      <h3 style={{ marginBottom: "25px" }}>
        🚗 Add Vehicle & Assign Driver
      </h3>

      <form onSubmit={handleSubmit} style={formStyle}>

        <input
          style={inputStyle}
          placeholder="Vehicle Name"
          value={vehicleName}
          onChange={(e) => setVehicleName(e.target.value)}
          required
        />

        <input
          style={inputStyle}
          placeholder="Vehicle Registration Number"
          value={vehicleNumber}
          onChange={(e) => setVehicleNumber(e.target.value)}
          required
        />

        <input
          style={inputStyle}
          placeholder="Vehicle Type"
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value)}
          required
        />

        <input
          style={inputStyle}
          placeholder="Model Year"
          type="number"
          value={modelYear}
          onChange={(e) => setModelYear(e.target.value)}
          required
        />

        <input
          style={inputStyle}
          placeholder="Millage"
          type="number"
          value={millage}
          onChange={(e) => setMillage(e.target.value)}
          required
        />

        <select
          style={inputStyle}
          onChange={handleDriverSelect}
          required
        >

          <option value="">Select Driver</option>

          {drivers.map((d, index) => (

            <option
              key={index}
              value={`${d.fullName}|${d.licenseNo}`}
            >

              {d.fullName} - {d.licenseNo}

            </option>

          ))}

        </select>

        <button style={buttonStyle}>
          Add Vehicle
        </button>

      </form>

    </div>

  );
}


/* STYLES */

const formStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "15px",
  maxWidth: "700px"
};

const inputStyle = {
  padding: "10px",
  borderRadius: "6px",
  border: "1px solid #ccc"
};

const buttonStyle = {
  gridColumn: "span 2",
  padding: "12px",
  background: "#4f46e5",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: "600"
};

export default AddVehicleAssignDriver;