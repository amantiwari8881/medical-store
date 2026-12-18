import { useEffect, useState } from "react";
import PageHeading from "../../../components/PageHeading";
import MedicineCard from "../components/MedicineCard";
import {
  getMedicines,
  updateMedicine,
  deleteMedicine,
} from "../services/medicineApi";

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit state
  const [editingMed, setEditingMed] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchMedicines = async (searchText = "") => {
    try {
      setLoading(true);
      setError("");
      const res = await getMedicines(searchText);
      setMedicines(res.data);
    } catch (err) {
      setError("Medicines load nahi ho payin. Check karein backend chal raha hai ya nahi.");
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
    const confirmDelete = window.confirm(`Kya aap "${name}" ko delete karna chahte hain?`);
    if (!confirmDelete) return;

    try {
      await deleteMedicine(id);
      setMedicines((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert("Delete karne mein problem aayi.");
    }
  };

  const handleEditClick = (med) => {
    setEditingMed({
      ...med,
      price: med.price ?? "",
      stock: med.stock ?? 0,
      expiryDate: med.expiryDate ? med.expiryDate.slice(0, 10) : "",
    });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await updateMedicine(editingMed._id, {
        name: editingMed.name,
        salt: editingMed.salt,
        company: editingMed.company,
        category: editingMed.category,
        price: Number(editingMed.price),
        stock: Number(editingMed.stock || 0),
        expiryDate: editingMed.expiryDate || undefined,
        sideEffects: editingMed.sideEffects,
        description: editingMed.description,
      });

      const updatedItem = res.data?.medicine || res.data;
      setMedicines((prev) =>
        prev.map((item) => (item._id === editingMed._id ? updatedItem : item))
      );
      setEditingMed(null);
    } catch (err) {
      alert(err.response?.data?.message || "Update karne mein problem aayi.");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.55rem 0.75rem",
    borderRadius: "6px",
    border: "1px solid var(--color-border)",
    fontSize: "0.9rem",
  };

  return (
    <div className="container">
      <PageHeading
        title="Medicines Inventory"
        subtitle="Apni store ki saari medicines dekhein, search karein, edit karein aur manage karein"
      />

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}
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
            border: "1px solid var(--color-border)",
            fontSize: "0.95rem",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "0.65rem 1.25rem",
            backgroundColor: "var(--color-primary)",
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

      {/* Edit Form Modal / Box */}
      {editingMed && (
        <div
          style={{
            background: "var(--color-card-bg)",
            border: "2px solid var(--color-primary)",
            borderRadius: "var(--radius-card)",
            padding: "1.25rem",
            marginBottom: "1.5rem",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <h3 style={{ color: "var(--color-heading)", marginBottom: "1rem" }}>
            Edit Medicine: {editingMed.name}
          </h3>
          <form
            onSubmit={handleUpdateSubmit}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "0.75rem",
            }}
          >
            <input
              style={inputStyle}
              placeholder="Medicine Name *"
              value={editingMed.name}
              onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })}
              required
            />
            <input
              style={inputStyle}
              placeholder="Salt / Composition"
              value={editingMed.salt || ""}
              onChange={(e) => setEditingMed({ ...editingMed, salt: e.target.value })}
            />
            <input
              style={inputStyle}
              placeholder="Company"
              value={editingMed.company || ""}
              onChange={(e) => setEditingMed({ ...editingMed, company: e.target.value })}
            />
            <input
              style={inputStyle}
              placeholder="Category"
              value={editingMed.category || ""}
              onChange={(e) => setEditingMed({ ...editingMed, category: e.target.value })}
            />
            <input
              style={inputStyle}
              type="number"
              min="0"
              placeholder="Price (₹) *"
              value={editingMed.price}
              onChange={(e) => setEditingMed({ ...editingMed, price: e.target.value })}
              required
            />
            <input
              style={inputStyle}
              type="number"
              min="0"
              placeholder="Stock"
              value={editingMed.stock}
              onChange={(e) => setEditingMed({ ...editingMed, stock: e.target.value })}
            />
            <input
              style={inputStyle}
              type="date"
              value={editingMed.expiryDate || ""}
              onChange={(e) => setEditingMed({ ...editingMed, expiryDate: e.target.value })}
            />
            <input
              style={inputStyle}
              placeholder="Side Effects"
              value={editingMed.sideEffects || ""}
              onChange={(e) => setEditingMed({ ...editingMed, sideEffects: e.target.value })}
            />
            <textarea
              style={{ ...inputStyle, gridColumn: "1 / -1", minHeight: "60px" }}
              placeholder="Description"
              value={editingMed.description || ""}
              onChange={(e) => setEditingMed({ ...editingMed, description: e.target.value })}
            />
            <div style={{ gridColumn: "1 / -1", display: "flex", gap: "0.75rem" }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: "0.6rem 1.25rem",
                  background: "var(--color-primary)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {saving ? "Updating..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditingMed(null)}
                style={{
                  padding: "0.6rem 1.25rem",
                  background: "transparent",
                  color: "var(--color-text)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading && <p>Loading medicines...</p>}
      {error && <p style={{ color: "var(--color-danger)" }}>{error}</p>}

      {!loading && !error && medicines.length === 0 && (
        <p style={{ color: "var(--color-muted)" }}>
          Abhi koi medicine nahi mili. + Add Medicine tab se add karein!
        </p>
      )}

      {/* Medicines Grid */}
      <div className="medicine-grid">
        {medicines.map((med) => (
          <MedicineCard
            key={med._id}
            medicine={med}
            actions={
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  onClick={() => handleEditClick(med)}
                  style={{
                    padding: "0.4rem 0.8rem",
                    backgroundColor: "var(--color-primary)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(med._id, med.name)}
                  style={{
                    padding: "0.4rem 0.8rem",
                    backgroundColor: "transparent",
                    color: "var(--color-danger)",
                    border: "1px solid var(--color-danger)",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "0.85rem",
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