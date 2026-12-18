import api from "../../../services/api";

// 1. Saari medicines laana (optional search ke sath)
export const getMedicines = (search = "") => {
  return api.get("/medicines", {
    params: search ? { search } : {},
  });
};

// 2. Single medicine add karna
export const addMedicine = (data) => {
  return api.post("/medicines", data);
};

// 3. Bulk medicines add karna (array)
export const addBulkMedicines = (medicinesArray) => {
  return api.post("/medicines/bulk", medicinesArray);
};

// 4. Excel / CSV file upload karna
export const uploadMedicinesExcel = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/medicines/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// 5. Medicine update karna
export const updateMedicine = (id, data) => {
  return api.put(`/medicines/${id}`, data);
};

// 6. Medicine delete karna
export const deleteMedicine = (id) => {
  return api.delete(`/medicines/${id}`);
};