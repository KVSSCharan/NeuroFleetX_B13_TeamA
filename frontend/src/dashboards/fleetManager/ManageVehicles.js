import React, { useEffect, useState } from "react";

function ManageVehicles() {

  const [vehicles, setVehicles] = useState([]);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:8080/fleet/vehicles", {
        headers: {
          "Authorization": "Bearer " + token
        }
      });

      const data = await res.json();
      setVehicles(data);

    } catch (err) {
      console.error("Failed to load vehicles");
    }
  };

  const handleDelete = async (vehicleNumber) => {

    if (!window.confirm("Delete this vehicle?")) return;

    try {

      const token = localStorage.getItem("token");

      await fetch(`http://localhost:8080/fleet/vehicles/${vehicleNumber}`, {
        method: "DELETE",
        headers: {
          "Authorization": "Bearer " + token
        }
      });

      alert("Vehicle deleted");
      fetchVehicles();

    } catch {
      alert("Delete failed");
    }
  };

  const startEdit = (vehicle) => {
    setEditingVehicle(vehicle.vehicleNumber);
    setEditData(vehicle);
  };

  const handleEditChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  const saveEdit = async () => {

    try {

      const token = localStorage.getItem("token");

      await fetch(`http://localhost:8080/fleet/vehicles/${editingVehicle}`, {

        method: "PUT",

        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },

        body: JSON.stringify(editData)

      });

      alert("Vehicle updated");

      setEditingVehicle(null);
      fetchVehicles();

    } catch {

      alert("Update failed");

    }
  };

  return (

    <div>

      <h3 style={{ marginBottom: "25px" }}>
        🛠 Manage Vehicles
      </h3>

      <table style={tableStyle}>

        <thead>

          <tr>
            <th>Vehicle</th>
            <th>Number</th>
            <th>Type</th>
            <th>Driver</th>
            <th>Status</th>
            <th>Fuel</th>
            <th>Location</th>
            <th>Actions</th>
          </tr>

        </thead>

        <tbody>

          {vehicles.map((v) => (

            <tr key={v.vehicleNumber}>

              <td>{v.vehicleName}</td>

              <td>{v.vehicleNumber}</td>

              <td>
                {editingVehicle === v.vehicleNumber
                  ? <input name="vehicleType" value={editData.vehicleType} onChange={handleEditChange}/>
                  : v.vehicleType}
              </td>

              <td>{v.driverName}</td>

              <td>

                {editingVehicle === v.vehicleNumber ? (

                  <select
                    name="status"
                    value={editData.status}
                    onChange={handleEditChange}
                  >

                    <option value="AVAILABLE">Available</option>
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="MAINTENANCE">Maintenance</option>

                  </select>

                ) : v.status}

              </td>

              <td>
                {editingVehicle === v.vehicleNumber
                  ? <input name="fuelLevel" value={editData.fuelLevel} onChange={handleEditChange}/>
                  : v.fuelLevel + "%"}
              </td>

              <td>{v.location || "-"}</td>

              <td>

                {editingVehicle === v.vehicleNumber ? (

                  <>
                    <button style={saveBtn} onClick={saveEdit}>Save</button>
                    <button style={cancelBtn} onClick={() => setEditingVehicle(null)}>Cancel</button>
                  </>

                ) : (

                  <>
                    <button style={editBtn} onClick={() => startEdit(v)}>Edit</button>
                    <button style={deleteBtn} onClick={() => handleDelete(v.vehicleNumber)}>Delete</button>
                  </>

                )}

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );
}


/* STYLES */

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  background: "white",
  borderRadius: "8px",
  overflow: "hidden",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
};

const editBtn = {
  background: "#4f46e5",
  color: "white",
  border: "none",
  padding: "6px 10px",
  marginRight: "6px",
  borderRadius: "4px",
  cursor: "pointer"
};

const deleteBtn = {
  background: "#ef4444",
  color: "white",
  border: "none",
  padding: "6px 10px",
  borderRadius: "4px",
  cursor: "pointer"
};

const saveBtn = {
  background: "#16a34a",
  color: "white",
  border: "none",
  padding: "6px 10px",
  marginRight: "6px",
  borderRadius: "4px",
  cursor: "pointer"
};

const cancelBtn = {
  background: "#6b7280",
  color: "white",
  border: "none",
  padding: "6px 10px",
  borderRadius: "4px",
  cursor: "pointer"
};

export default ManageVehicles;