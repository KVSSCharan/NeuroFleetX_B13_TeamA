import axios from "axios";

const API_BASE = "http://localhost:8080";

/* ================= VEHICLE APIs ================= */

// Get all vehicles (Admin / Fleet Manager)
export const getAllVehicles = async () => {
  return axios.get(`${API_BASE}/vehicles`);
};

// Get available vehicles (Customer)
export const getAvailableVehicles = async () => {
  return axios.get(`${API_BASE}/customer/vehicles`);
};

// Add vehicle (Fleet Manager)
export const addVehicle = async (vehicle) => {
  return axios.post(`${API_BASE}/fleet/vehicles`, vehicle);
};

// Update vehicle (Fleet Manager)
export const updateVehicle = async (vehicleId, vehicle) => {
  return axios.put(`${API_BASE}/fleet/vehicles/${vehicleId}`, vehicle);
};

// Delete vehicle (Fleet Manager)
export const deleteVehicle = async (vehicleId) => {
  return axios.delete(`${API_BASE}/fleet/vehicles/${vehicleId}`);
};

// Driver telemetry update
export const updateTelemetry = async (vehicleId, data) => {
  return axios.put(
    `${API_BASE}/driver/vehicles/${vehicleId}/telemetry`,
    data
  );
};