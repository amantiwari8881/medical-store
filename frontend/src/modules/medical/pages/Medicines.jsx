import { useEffect, useState } from "react";
import PageHeading from "../../../components/PageHeading";
import MedicineCard from "../components/MedicineCard";
import { getMedicines, deleteMedicine } from "../services/medicineApi";

function Medicines() {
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

  return (
    <div className="container">
      <PageHeading
        title="Medicines Inventory"
        subtitle="Apni store ki saari medicines dekhein, search karein aur manage karein"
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

      {loading && <p>Loading medicines...</p>}
      {error && <p style={{ color: "var(--color-danger)" }}>{error}</p>}

      {!loading && !error && medicines.length === 0 && (
        <p style={{ color: "var(--color-muted)" }}>
          Abhi koi medicine nahi mili. Agle step mein hum Single, Bulk aur Excel upload page banayenge!
        </p>
      )}

      {/* Medicines Grid */}
      <div className="medicine-grid">
        {medicines.map((med) => (
          <MedicineCard
            key={med._id}
            medicine={med}
            actions={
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
            }
          />
        ))}
      </div>
    </div>
  );
}

export default Medicines;