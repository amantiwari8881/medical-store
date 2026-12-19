import { useState } from "react";
import {
  addMedicine,
  addBulkMedicines,
  uploadMedicinesExcel,
} from "../services/medicineApi";

/**
 * Default empty template for a single medicine record.
 * Used to initialize and reset both Single Add and Bulk Add forms.
 */
const EMPTY_MEDICINE = {
  name: "",
  strength: "",
  form: "Tablet",
  salt: "",
  company: "",
  category: "General",
  batchNumber: "",
  price: "",
  stock: "",
  expiryDate: "",
  sideEffects: "",
  description: "",
};

/**
 * Supported dosage forms shown in dropdown menus.
 */
const DOSAGE_FORMS = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Injection",
  "Drops",
  "Cream / Ointment",
  "Inhaler",
  "Powder / Sachet",
  "Other",
];

/**
 * Expected column headers for Excel / CSV bulk upload.
 */
const CSV_COLUMNS = [
  "name",
  "strength",
  "form",
  "salt",
  "company",
  "category",
  "batchNumber",
  "price",
  "stock",
  "expiryDate",
  "sideEffects",
  "description",
];

/**
 * Safely extracts a clear, user-friendly error message from Axios or JS errors.
 * Handles backend validation errors, HTTP status errors, and offline/network failures.
 */
const extractErrorMessage = (err, fallbackMessage) => {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.response?.data?.error) {
    return err.response.data.error;
  }
  if (err?.code === "ERR_NETWORK" || !err?.response) {
    return "Network error: Unable to reach the server. Please check if the backend is running.";
  }
  if (err?.response?.status) {
    return `${fallbackMessage} (HTTP ${err.response.status})`;
  }
  return err?.message || fallbackMessage;
};

function AddMedicine() {
  // Active tab state: "single" | "bulk" | "excel"
  const [activeTab, setActiveTab] = useState("single");

  // Feedback alerts and submission state
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Form states for each tab
  const [singleData, setSingleData] = useState({ ...EMPTY_MEDICINE });
  const [bulkRows, setBulkRows] = useState([{ ...EMPTY_MEDICINE }]);
  const [selectedFile, setSelectedFile] = useState(null);

  /**
   * Clears success and error banners before a new action or tab switch.
   */
  const resetAlerts = () => {
    setMessage("");
    setError("");
  };

  /**
   * Validates a medicine object before sending it to the backend.
   * Returns an error string if invalid, or null if valid.
   */
  const validateMedicine = (item, rowNumber = null) => {
    const prefix = rowNumber !== null ? `Row ${rowNumber}: ` : "";

    if (!item.name || item.name.trim() === "") {
      return `${prefix}Medicine name is required.`;
    }
    if (item.price === "" || isNaN(Number(item.price)) || Number(item.price) < 0) {
      return `${prefix}Please enter a valid non-negative price.`;
    }
    if (item.stock !== "" && (isNaN(Number(item.stock)) || Number(item.stock) < 0)) {
      return `${prefix}Stock quantity must be 0 or greater.`;
    }
    return null;
  };

  // =========================================================================
  // 1. SINGLE ADD HANDLER
  // =========================================================================
  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    resetAlerts();

    const validationError = validateMedicine(singleData);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      await addMedicine({
        ...singleData,
        name: singleData.name.trim(),
        strength: singleData.strength.trim(),
        salt: singleData.salt.trim(),
        company: singleData.company.trim(),
        category: singleData.category.trim() || "General",
        batchNumber: singleData.batchNumber.trim(),
        price: Number(singleData.price),
        stock: Number(singleData.stock || 0),
        expiryDate: singleData.expiryDate || undefined,
      });

      setMessage(`"${singleData.name.trim()}" has been added to inventory successfully.`);
      setSingleData({ ...EMPTY_MEDICINE });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to add medicine."));
    } finally {
      setLoading(false);
    }
  };

  // =========================================================================
  // 2. BULK ADD HANDLERS
  // =========================================================================
  const handleBulkChange = (index, field, value) => {
    setBulkRows((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addBulkRow = () => {
    setBulkRows((prev) => [...prev, { ...EMPTY_MEDICINE }]);
  };

  const removeBulkRow = (index) => {
    if (bulkRows.length === 1) return;
    setBulkRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    resetAlerts();

    // Ignore completely blank rows so users aren't blocked by an unused extra row
    const nonEmptyRows = bulkRows.filter(
      (row) => row.name.trim() !== "" || row.price !== "" || row.salt.trim() !== ""
    );

    if (nonEmptyRows.length === 0) {
      setError("Please fill in at least one medicine row (Name and Price are required).");
      return;
    }

    // Validate every filled row before making the API call
    for (let i = 0; i < nonEmptyRows.length; i++) {
      const rowError = validateMedicine(nonEmptyRows[i], i + 1);
      if (rowError) {
        setError(rowError);
        return;
      }
    }

    try {
      setLoading(true);
      const formattedPayload = nonEmptyRows.map((row) => ({
        ...row,
        name: row.name.trim(),
        strength: row.strength.trim(),
        salt: row.salt.trim(),
        company: row.company.trim(),
        category: row.category.trim() || "General",
        batchNumber: row.batchNumber.trim(),
        price: Number(row.price),
        stock: Number(row.stock || 0),
        expiryDate: row.expiryDate || undefined,
      }));

      const res = await addBulkMedicines(formattedPayload);
      setMessage(
        res.data?.message || `${formattedPayload.length} medicine(s) added successfully.`
      );
      setBulkRows([{ ...EMPTY_MEDICINE }]);
    } catch (err) {
      setError(extractErrorMessage(err, "Bulk upload failed."));
    } finally {
      setLoading(false);
    }
  };

  // =========================================================================
  // 3. EXCEL / CSV UPLOAD HANDLERS
  // =========================================================================
  const handleFileChange = (e) => {
    resetAlerts();
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    // Validate allowed file extensions
    const validExtensions = [".xlsx", ".xls", ".csv"];
    const lowerName = file.name.toLowerCase();
    const isValid = validExtensions.some((ext) => lowerName.endsWith(ext));

    if (!isValid) {
      setSelectedFile(null);
      e.target.value = "";
      setError("Invalid file type. Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.");
      return;
    }

    setSelectedFile(file);
  };

  const handleExcelSubmit = async (e) => {
    e.preventDefault();
    resetAlerts();

    if (!selectedFile) {
      setError("Please select an Excel (.xlsx) or CSV (.csv) file first.");
      return;
    }

    try {
      setLoading(true);
      const res = await uploadMedicinesExcel(selectedFile);
      let successMsg = res.data?.message || "File uploaded and processed successfully.";

      if (res.data?.skippedRows?.length > 0) {
        successMsg += ` (Skipped rows: ${res.data.skippedRows.join(", ")})`;
      }

      setMessage(successMsg);
      setSelectedFile(null);
      e.target.reset();
    } catch (err) {
      setError(extractErrorMessage(err, "Excel / CSV upload failed."));
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generates and downloads a sample CSV file that opens directly in Excel.
   */
  const handleDownloadTemplate = () => {
    const sampleRow = [
      "Dolo 650",
      "650mg",
      "Tablet",
      "Paracetamol",
      "Micro Labs",
      "Fever",
      "B2026A1",
      "35",
      "100",
      "2027-08-31",
      "Nausea, rare allergic reaction",
      "Used for fever and mild pain relief",
    ];

    const csvContent =
      CSV_COLUMNS.join(",") + "\n" + sampleRow.map((val) => `"${val}"`).join(",");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "medicines-template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // =========================================================================
  // REUSABLE STYLES (Matches MedERP Deep Navy Theme)
  // =========================================================================
  const labelStyle = {
    display: "block",
    fontSize: "0.8rem",
    fontWeight: 600,
    color: "#334155",
    marginBottom: "0.3rem",
  };

  const inputStyle = {
    width: "100%",
    padding: "0.6rem 0.75rem",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    fontSize: "0.9rem",
    color: "#0f172a",
    background: "#fff",
    boxSizing: "border-box",
    outline: "none",
  };

  const sectionTitleStyle = {
    fontSize: "0.82rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: "#0b1a4b",
    margin: "0 0 0.75rem 0",
    paddingBottom: "0.4rem",
    borderBottom: "1px solid #e2e8f0",
  };

  const tabBtnStyle = (tab) => ({
    padding: "0.58rem 1.2rem",
    borderRadius: "8px",
    border: activeTab === tab ? "1px solid #0b1a4b" : "1px solid #cbd5e1",
    backgroundColor: activeTab === tab ? "#0b1a4b" : "#fff",
    color: activeTab === tab ? "#fff" : "#334155",
    fontWeight: 600,
    fontSize: "0.88rem",
    cursor: "pointer",
    transition: "all 0.2s ease",
  });

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "1.5rem",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
  };

  return (
    <div style={{ maxWidth: "1150px", margin: "1.25rem auto", padding: "0 1.25rem" }}>
      {/* Page Subtitle */}
      <p style={{ margin: "0 0 1rem 0", fontSize: "0.9rem", color: "#64748b" }}>
        Add a single medicine, enter multiple rows in bulk, or import your inventory from an Excel / CSV file.
      </p>

      {/* Tab Switcher */}
      <div style={{ display: "flex", gap: "0.65rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
        <button
          type="button"
          style={tabBtnStyle("single")}
          onClick={() => {
            setActiveTab("single");
            resetAlerts();
          }}
        >
          Single Add
        </button>
        <button
          type="button"
          style={tabBtnStyle("bulk")}
          onClick={() => {
            setActiveTab("bulk");
            resetAlerts();
          }}
        >
          Bulk Add
        </button>
        <button
          type="button"
          style={tabBtnStyle("excel")}
          onClick={() => {
            setActiveTab("excel");
            resetAlerts();
          }}
        >
          Excel / CSV Upload
        </button>
      </div>

      {/* Success & Error Alert Banners */}
      {message && (
        <div
          role="status"
          style={{
            padding: "0.75rem 1rem",
            background: "#dcfce7",
            color: "#166534",
            border: "1px solid #bbf7d0",
            borderRadius: "8px",
            marginBottom: "1rem",
            fontWeight: 600,
            fontSize: "0.9rem",
          }}
        >
          {message}
        </div>
      )}
      {error && (
        <div
          role="alert"
          style={{
            padding: "0.75rem 1rem",
            background: "#fef2f2",
            color: "#b91c1c",
            border: "1px solid #fecaca",
            borderRadius: "8px",
            marginBottom: "1rem",
            fontWeight: 600,
            fontSize: "0.9rem",
          }}
        >
          {error}
        </div>
      )}

      {/* =====================================================================
          TAB 1: SINGLE ADD FORM
      ===================================================================== */}
      {activeTab === "single" && (
        <form onSubmit={handleSingleSubmit} style={cardStyle} noValidate>
          {/* Section A: Basic Medicine Info */}
          <h4 style={sectionTitleStyle}>Basic Details</h4>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            <div>
              <label style={labelStyle}>Medicine Name *</label>
              <input
                style={inputStyle}
                placeholder="e.g. Dolo, Augmentin"
                value={singleData.name}
                onChange={(e) => setSingleData({ ...singleData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Strength / Dosage (mg, ml)</label>
              <input
                style={inputStyle}
                placeholder="e.g. 500mg, 650mg, 10ml"
                value={singleData.strength}
                onChange={(e) => setSingleData({ ...singleData, strength: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Form / Type</label>
              <select
                style={inputStyle}
                value={singleData.form}
                onChange={(e) => setSingleData({ ...singleData, form: e.target.value })}
              >
                {DOSAGE_FORMS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Salt / Composition</label>
              <input
                style={inputStyle}
                placeholder="e.g. Paracetamol"
                value={singleData.salt}
                onChange={(e) => setSingleData({ ...singleData, salt: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Company / Manufacturer</label>
              <input
                style={inputStyle}
                placeholder="e.g. Micro Labs, Cipla"
                value={singleData.company}
                onChange={(e) => setSingleData({ ...singleData, company: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Category</label>
              <input
                style={inputStyle}
                placeholder="e.g. Fever, Antibiotic"
                value={singleData.category}
                onChange={(e) => setSingleData({ ...singleData, category: e.target.value })}
              />
            </div>
          </div>

          {/* Section B: Pricing & Inventory */}
          <h4 style={sectionTitleStyle}>Pricing &amp; Stock</h4>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            <div>
              <label style={labelStyle}>Batch Number</label>
              <input
                style={inputStyle}
                placeholder="e.g. B2026A1"
                value={singleData.batchNumber}
                onChange={(e) => setSingleData({ ...singleData, batchNumber: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Price (₹) *</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={singleData.price}
                onChange={(e) => setSingleData({ ...singleData, price: e.target.value })}
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Stock Quantity</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                placeholder="e.g. 50"
                value={singleData.stock}
                onChange={(e) => setSingleData({ ...singleData, stock: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Expiry Date</label>
              <input
                style={inputStyle}
                type="date"
                value={singleData.expiryDate}
                onChange={(e) => setSingleData({ ...singleData, expiryDate: e.target.value })}
              />
            </div>
          </div>

          {/* Section C: Additional Notes */}
          <h4 style={sectionTitleStyle}>Additional Information</h4>
          <div style={{ display: "grid", gap: "1rem" }}>
            <div>
              <label style={labelStyle}>Side Effects</label>
              <input
                style={inputStyle}
                placeholder="e.g. Nausea, Headache, Drowsiness"
                value={singleData.sideEffects}
                onChange={(e) => setSingleData({ ...singleData, sideEffects: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Description / Usage Note</label>
              <textarea
                style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }}
                placeholder="Short description or usage instructions..."
                value={singleData.description}
                onChange={(e) => setSingleData({ ...singleData, description: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              marginTop: "1.5rem",
              padding: "0.78rem",
              background: "#0b1a4b",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              fontWeight: 600,
              fontSize: "0.95rem",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.75 : 1,
            }}
          >
            {loading ? "Saving Medicine..." : "Save Medicine"}
          </button>
        </form>
      )}

      {/* =====================================================================
          TAB 2: BULK ADD FORM (Responsive Scrollable Table Layout)
      ===================================================================== */}
      {activeTab === "bulk" && (
        <form onSubmit={handleBulkSubmit} style={cardStyle} noValidate>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 0.5rem" }}>
              <thead>
                <tr style={{ textAlign: "left", fontSize: "0.78rem", color: "#475569" }}>
                  <th style={{ padding: "0 0.35rem", minWidth: "140px" }}>Name *</th>
                  <th style={{ padding: "0 0.35rem", minWidth: "95px" }}>Strength</th>
                  <th style={{ padding: "0 0.35rem", minWidth: "120px" }}>Form</th>
                  <th style={{ padding: "0 0.35rem", minWidth: "130px" }}>Salt</th>
                  <th style={{ padding: "0 0.35rem", minWidth: "120px" }}>Company</th>
                  <th style={{ padding: "0 0.35rem", minWidth: "85px" }}>Price (₹) *</th>
                  <th style={{ padding: "0 0.35rem", minWidth: "80px" }}>Stock</th>
                  {bulkRows.length > 1 && <th style={{ padding: "0 0.35rem" }}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {bulkRows.map((row, index) => (
                  <tr key={index}>
                    <td style={{ padding: "0 0.25rem" }}>
                      <input
                        style={inputStyle}
                        placeholder="Dolo"
                        value={row.name}
                        onChange={(e) => handleBulkChange(index, "name", e.target.value)}
                      />
                    </td>
                    <td style={{ padding: "0 0.25rem" }}>
                      <input
                        style={inputStyle}
                        placeholder="650mg"
                        value={row.strength}
                        onChange={(e) => handleBulkChange(index, "strength", e.target.value)}
                      />
                    </td>
                    <td style={{ padding: "0 0.25rem" }}>
                      <select
                        style={inputStyle}
                        value={row.form}
                        onChange={(e) => handleBulkChange(index, "form", e.target.value)}
                      >
                        {DOSAGE_FORMS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ padding: "0 0.25rem" }}>
                      <input
                        style={inputStyle}
                        placeholder="Paracetamol"
                        value={row.salt}
                        onChange={(e) => handleBulkChange(index, "salt", e.target.value)}
                      />
                    </td>
                    <td style={{ padding: "0 0.25rem" }}>
                      <input
                        style={inputStyle}
                        placeholder="Micro Labs"
                        value={row.company}
                        onChange={(e) => handleBulkChange(index, "company", e.target.value)}
                      />
                    </td>
                    <td style={{ padding: "0 0.25rem" }}>
                      <input
                        style={inputStyle}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="35"
                        value={row.price}
                        onChange={(e) => handleBulkChange(index, "price", e.target.value)}
                      />
                    </td>
                    <td style={{ padding: "0 0.25rem" }}>
                      <input
                        style={inputStyle}
                        type="number"
                        min="0"
                        placeholder="100"
                        value={row.stock}
                        onChange={(e) => handleBulkChange(index, "stock", e.target.value)}
                      />
                    </td>
                    {bulkRows.length > 1 && (
                      <td style={{ padding: "0 0.25rem" }}>
                        <button
                          type="button"
                          onClick={() => removeBulkRow(index)}
                          style={{
                            padding: "0.55rem 0.75rem",
                            background: "#fef2f2",
                            color: "#dc2626",
                            border: "1px solid #fecaca",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: 600,
                            fontSize: "0.82rem",
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              flexWrap: "wrap",
              marginTop: "1rem",
              paddingTop: "1rem",
              borderTop: "1px solid #e2e8f0",
            }}
          >
            <button
              type="button"
              onClick={addBulkRow}
              style={{
                padding: "0.65rem 1.1rem",
                background: "#fff",
                color: "#0b1a4b",
                border: "1px solid #0b1a4b",
                borderRadius: "8px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              + Add Another Row
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "0.65rem 1.5rem",
                background: "#0b1a4b",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.75 : 1,
              }}
            >
              {loading ? "Saving All..." : `Save All (${bulkRows.length})`}
            </button>
          </div>
        </form>
      )}

      {/* =====================================================================
          TAB 3: EXCEL / CSV UPLOAD
      ===================================================================== */}
      {activeTab === "excel" && (
        <form onSubmit={handleExcelSubmit} style={cardStyle}>
          <p style={{ margin: "0 0 0.75rem 0", fontSize: "0.92rem", color: "#334155" }}>
            Upload an Excel (<strong>.xlsx</strong>, <strong>.xls</strong>) or CSV (<strong>.csv</strong>) file containing your inventory.
          </p>

          <div
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "0.75rem 1rem",
              marginBottom: "1.25rem",
              fontSize: "0.82rem",
              color: "#475569",
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: "#0b1a4b" }}>Required / Supported Columns:</strong>{" "}
            {CSV_COLUMNS.join(", ")}
          </div>

          <label
            style={{
              display: "block",
              padding: "1.5rem",
              border: "2px dashed #94a3b8",
              borderRadius: "10px",
              background: "#f8fafc",
              textAlign: "center",
              cursor: "pointer",
              marginBottom: "1.25rem",
            }}
          >
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              style={{ display: "block", margin: "0 auto 0.5rem auto" }}
            />
            <span style={{ fontSize: "0.82rem", color: "#64748b" }}>
              {selectedFile
                ? `Selected file: ${selectedFile.name}`
                : "Supported formats: .xlsx, .xls, .csv"}
            </span>
          </label>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "0.7rem 1.5rem",
                background: "#0b1a4b",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.75 : 1,
              }}
            >
              {loading ? "Uploading..." : "Upload File"}
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              style={{
                padding: "0.7rem 1.25rem",
                background: "#fff",
                color: "#0b1a4b",
                border: "1px solid #0b1a4b",
                borderRadius: "8px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Download Sample Template (.csv)
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default AddMedicine;