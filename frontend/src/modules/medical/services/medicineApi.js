import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/medicines",
});

// Har request ke sath JWT token bhejne ke liye
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getMedicines = (search = "") =>
  API.get(search ? `/?search=${encodeURIComponent(search)}` : "/");

export const addMedicine = (data) => API.post("/", data);

export const addBulkMedicines = (data) => API.post("/bulk", data);

export const uploadMedicinesExcel = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return API.post("/upload-excel", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const updateMedicine = (id, data) => API.put(`/${id}`, data);

export const deleteMedicine = (id) => API.delete(`/${id}`);