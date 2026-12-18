import { useEffect, useState } from "react";
import PageHeading from "../../../components/PageHeading";
import MedicineCard from "../components/MedicineCard";
import { getMedicines } from "../services/medicineApi";

function Store() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMedicines = async (searchText = "") => {
    try {
      setLoading(true);
      setError("");
      const res = await getMedicines(searchText);
      setMedicines(res.data);
    } catch (err) {
      setError("Medicines load nahi ho payin. Please try again later.");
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

  return (
    <div className="container">
      <PageHeading
        title="Medical Store"
        subtitle="Medicines search karein, price, salt aur side effects dekhein"
      />

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}
      >
        <input
          type="text"
          placeholder="Search medicine by name, salt, or company..."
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

      {loading && <p>Loading medicines...</p>}
      {error && <p style={{ color: "var(--color-danger)" }}>{error}</p>}

      {!loading && !error && medicines.length === 0 && (
        <p style={{ color: "var(--color-muted)" }}>
          Koi medicine nahi mili.
        </p>
      )}

      {/* User View: Sirf info aur stock status (No Edit/Delete buttons) */}
      <div className="medicine-grid">
        {medicines.map((med) => (
          <MedicineCard
            key={med._id}
            medicine={med}
            actions={
              <span
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: med.stock > 0 ? "#166534" : "var(--color-danger)",
                }}
              >
                {med.stock > 0 ? "In Stock" : "Out of Stock"}
              </span>
            }
          />
        ))}
      </div>
    </div>
  );
}

export default Store;
