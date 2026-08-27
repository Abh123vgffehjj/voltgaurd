import axios from "axios";

// The backend URL comes from an environment variable, so the same
// code works locally and after deployment - see .env.example.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_URL });

export async function fetchDashboardStats() {
  const res = await api.get("/dashboard/stats");
  return res.data;
}

export async function fetchDevices() {
  const res = await api.get("/devices");
  return res.data;
}

export async function fetchFaults(filters = {}) {
  const res = await api.get("/faults", { params: filters });
  return res.data;
}

export async function fetchDeviceReadings(deviceId) {
  const res = await api.get(`/devices/${deviceId}/readings`);
  return res.data;
}

export default api;
