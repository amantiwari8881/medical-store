import { useEffect, useState } from "react";
import MedicineCard from "../components/MedicineCard";
import {
  getMedicines,
  updateMedicine,
  deleteMedicine,
} from "../services/medicineApi";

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
 * Safely extracts a readable error message from Axios or JS errors.
 */
const extractErrorMessage = (err, fallbackMessage) => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.code === "ERR_NETWORK" || !err?.response) {
    return "Network error: Unable to reach the server. Please check if the backend is running.";
  }
  return err?.message || fallbackMessage;
};

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | expired | soon | lowstock
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Edit form state
  const [editingMed, setEditingMed] = useState(null);
  const [saving, setSaving] = useState(false);

  /**
   * Fetches medicines from the backend API, optionally filtered by search text.
   */
  const fetchMedicines = async (searchText = "") => {
    try {
      setLoading(true);
      setError("");
      const res = await getMedicines(searchText);
      setMedicines(res.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load medicines. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMedicines(search);
  };

  const handleDelete = async (id, name) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${name}"?`);
    if (!confirmDelete) return;

    try {
      setError("");
      setSuccessMsg("");
      await deleteMedicine(id);
      setMedicines((prev) => prev.filter((item) => item._id !== id));
      setSuccessMsg(`"${name}" was deleted successfully.`);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to delete medicine."));
    }
  };

  const handleEditClick = (med) => {
    setError("");
    setSuccessMsg("");
    setEditingMed({
      ...med,
      strength: med.strength || "",
      form: med.form || "Tablet",
      batchNumber: med.batchNumber || "",
      price: med.price ?? "",
      stock: med.stock ?? 0,
      expiryDate: med.expiryDate ? med.expiryDate.slice(0, 10) : "",
    });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!editingMed.name?.trim()) {
      setError("Medicine name is required.");
      return;
    }
    if (editingMed.price === "" || Number(editingMed.price) < 0) {
      setError("Please enter a valid non-negative price.");
      return;
    }

    try {
      setSaving(true);
      const res = await updateMedicine(editingMed._id, {
        name: editingMed.name.trim(),
        strength: editingMed.strength.trim(),
        form: editingMed.form,
        salt: editingMed.salt?.trim() || "",
        company: editingMed.company?.trim() || "",
        category: editingMed.category?.trim() || "General",
        batchNumber: editingMed.batchNumber.trim(),
        price: Number(editingMed.price),
        stock: Number(editingMed.stock || 0),
        expiryDate: editingMed.expiryDate || undefined,
        sideEffects: editingMed.sideEffects?.trim() || "",
        description: editingMed.description?.trim() || "",
      });

      const updatedItem = res.data?.medicine || res.data;
      setMedicines((prev) =>
        prev.map((item) => (item._id === editingMed._id ? updatedItem : item))
      );
      setSuccessMsg(`"${editingMed.name.trim()}" updated successfully.`);
      setEditingMed(null);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to update medicine."));
    } finally {
      setSaving(false);
    }
  };

  // Expiry status calculation (expired vs expiring within 60 days)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sixtyDaysLater = new Date(today);
  sixtyDaysLater.setDate(today.getDate() + 60);

  const getExpiryInfo = (med) => {
    const raw = med.expiryDate || med.expiry;
    if (!raw) return { status: "ok", daysLeft: null };
    const exp = new Date(raw);
    if (isNaN(exp.getTime())) return { status: "ok", daysLeft: null };
    if (exp < today) return { status: "expired", daysLeft: 0 };
    if (exp <= sixtyDaysLater) {
      const daysLeft = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
      return { status: "soon", daysLeft };
    }
    return { status: "ok", daysLeft: null };
  };

  // Counts for filter pills
  const expiredCount = medicines.filter((m) => getExpiryInfo(m).status === "expired").length;
  const soonCount = medicines.filter((m) => getExpiryInfo(m).status === "soon").length;
  const lowStockCount = medicines.filter((m) => Number(m.stock) <= 10).length;

  const displayedMedicines = medicines.filter((med) => {
    if (filter === "expired") return getExpiryInfo(med).status === "expired";
    if (filter === "soon") return getExpiryInfo(med).status === "soon";
    if (filter === "lowstock") return Number(med.stock) <= 10;
    return true;
  });

  const labelStyle = {
    display: "block",
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#334155",
    marginBottom: "0.25rem",
  };

  const inputStyle = {
    width: "100%",
    padding: "0.55rem 0.75rem",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    fontSize: "0.9rem",
    boxSizing: "border-box",
    background: "#fff",
  };

  const pillStyle = (active, activeColor = "#0b1a4b") => ({
    padding: "0.45rem 0.9rem",
    borderRadius: "999px",
    border: active ? `1px solid ${activeColor}` : "1px solid #cbd5e1",
    background: active ? activeColor : "#fff",
    color: active ? "#fff" : "#334155",
    fontWeight: 600,
    fontSize: "0.84rem",
    cursor: "pointer",
  });

  return (
    <div style={{ maxWidth: "100%", margin: "1.25rem 0", padding: "0 1.5rem" }}>
      <p style={{ margin: "0 0 1rem 0", fontSize: "0.9rem", color: "#64748b" }}>
        View, search, edit, and track stock levels and expiry dates across your store inventory.
      </p>

      {/* Alerts */}
      {successMsg && (
        <div
          style={{
            padding: "0.7rem 1rem",
            background: "#dcfce7",
            color: "#166534",
            border: "1px solid #bbf7d0",
            borderRadius: "8px",
            marginBottom: "1rem",
            fontWeight: 600,
            fontSize: "0.9rem",
          }}
        >
          {successMsg}
        </div>
      )}
      {error && (
        <div
          style={{
            padding: "0.7rem 1rem",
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

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem", flexWrap: "wrap" }}
      >
        <input
          type="text"
          placeholder="Search by medicine name, salt, or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1,
            minWidth: "240px",
            padding: "0.65rem 0.9rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            fontSize: "0.92rem",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "0.65rem 1.35rem",
            backgroundColor: "#0b1a4b",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Search
        </button>
      </form>

      {/* Quick Filter Pills */}
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
        <button onClick={() => setFilter("all")} style={pillStyle(filter === "all")}>
          All ({medicines.length})
        </button>
        <button onClick={() => setFilter("expired")} style={pillStyle(filter === "expired", "#dc2626")}>
          Expired ({expiredCount})
        </button>
        <button onClick={() => setFilter("soon")} style={pillStyle(filter === "soon", "#d97706")}>
          Expiring Soon ({soonCount})
        </button>
        <button onClick={() => setFilter("lowstock")} style={pillStyle(filter === "lowstock", "#2563eb")}>
          Low Stock ({lowStockCount})
        </button>
      </div>

      {/* Inline Edit Form Panel */}
      {editingMed && (
        <div
          style={{
            background: "#fff",
            border: "2px solid #0b1a4b",
            borderRadius: "12px",
            padding: "1.25rem",
            marginBottom: "1.5rem",
            boxShadow: "0 4px 12px rgba(11, 26, 75, 0.08)",
          }}
        >
          <h3 style={{ color: "#0b1a4b", margin: "0 0 1rem 0" }}>
            Edit Medicine: {editingMed.name}
          </h3>
          <form
            onSubmit={handleUpdateSubmit}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "0.85rem",
            }}
          >
            <div>
              <label style={labelStyle}>Medicine Name *</label>
              <input
                style={inputStyle}
                value={editingMed.name}
                onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Strength / Dosage</label>
              <input
                style={inputStyle}
                placeholder="e.g. 500mg"
                value={editingMed.strength}
                onChange={(e) => setEditingMed({ ...editingMed, strength: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Form / Type</label>
              <select
                style={inputStyle}
                value={editingMed.form}
                onChange={(e) => setEditingMed({ ...editingMed, form: e.target.value })}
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
                value={editingMed.salt || ""}
                onChange={(e) => setEditingMed({ ...editingMed, salt: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Company</label>
              <input
                style={inputStyle}
                value={editingMed.company || ""}
                onChange={(e) => setEditingMed({ ...editingMed, company: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Category</label>
              <input
                style={inputStyle}
                value={editingMed.category || ""}
                onChange={(e) => setEditingMed({ ...editingMed, category: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Batch Number</label>
              <input
                style={inputStyle}
                value={editingMed.batchNumber}
                onChange={(e) => setEditingMed({ ...editingMed, batchNumber: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Price (₹) *</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="0.01"
                value={editingMed.price}
                onChange={(e) => setEditingMed({ ...editingMed, price: e.target.value })}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Stock Quantity</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                value={editingMed.stock}
                onChange={(e) => setEditingMed({ ...editingMed, stock: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Expiry Date</label>
              <input
                style={inputStyle}
                type="date"
                value={editingMed.expiryDate || ""}
                onChange={(e) => setEditingMed({ ...editingMed, expiryDate: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Side Effects</label>
              <input
                style={inputStyle}
                value={editingMed.sideEffects || ""}
                onChange={(e) => setEditingMed({ ...editingMed, sideEffects: e.target.value })}
              />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Description</label>
              <textarea
                style={{ ...inputStyle, minHeight: "60px", resize: "vertical" }}
                value={editingMed.description || ""}
                onChange={(e) => setEditingMed({ ...editingMed, description: e.target.value })}
              />
            </div>
            <div style={{ gridColumn: "1 / -1", display: "flex", gap: "0.75rem" }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: "0.6rem 1.35rem",
                  background: "#0b1a4b",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: saving ? "not-allowed" : "pointer",
                  fontWeight: 600,
                }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditingMed(null)}
                style={{
                  padding: "0.6rem 1.25rem",
                  background: "#f1f5f9",
                  color: "#334155",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading && <p style={{ color: "#64748b" }}>Loading medicines...</p>}

      {!loading && !error && displayedMedicines.length === 0 && (
        <p style={{ color: "#64748b" }}>
          No medicines found matching the selected filter.
        </p>
      )}

      {/* Medicines Grid (4 balanced cards per row on desktop) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))",
          gap: "1rem",
        }}
      >
        {displayedMedicines.map((med) => (
          <MedicineCard
            key={med._id}
            medicine={med}
            expiryInfo={getExpiryInfo(med)}
            actions={
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  onClick={() => handleEditClick(med)}
                  style={{
                    flex: 1,
                    padding: "0.45rem 0.8rem",
                    backgroundColor: "#0b1a4b",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(med._id, med.name)}
                  style={{
                    flex: 1,
                    padding: "0.45rem 0.8rem",
                    backgroundColor: "#fff",
                    color: "#dc2626",
                    border: "1px solid #fca5a5",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                  }}
                >
                  Delete
                </button>
              </div>
            }
          />
        ))}
      </div>
    </div>
  );
}

export default Medicines;