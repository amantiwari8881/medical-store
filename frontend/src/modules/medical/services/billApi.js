import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/bills",
});

// Har request ke sath JWT token bhejne ke liye
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getStoreSettings = () => API.get("/settings");
export const updateStoreSettings = (data) => API.put("/settings", data);

export const getBills = () => API.get("/");
export const createBill = (data) => API.post("/", data);