import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeading from "../components/PageHeading";
import { getMedicines } from "../modules/medical/services/medicineApi";

function Dashboard() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const res = await getMedicines();
        setMedicines(res.data || []);
      } catch (err) {
        setError("Dashboard data load nahi ho paya. Check karein backend chal raha hai ya nahi.");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Stats calculation
  const totalMedicines = medicines.length;
  const totalStock = medicines.reduce((sum, item) => sum + Number(item.stock || 0), 0);
  const lowStockItems = medicines.filter((item) => Number(item.stock || 0) <= 10);

  const today = new Date();
  const next30Days = new Date();
  next30Days.setDate(today.getDate() + 30);

  const expiringSoonItems = medicines.filter((item) => {
    if (!item.expiryDate) return false;
    const exp = new Date(item.expiryDate);
    return exp >= today && exp <= next30Days;
  });

  const statCardStyle = {
    background: "var(--color-card-bg)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-card)",
    padding: "1.25rem",
    boxShadow: "var(--shadow-card)",
  };

  return (
    <div className="container">
      <PageHeading
        title="Owner Dashboard"
        subtitle="Apni store ki inventory ka quick overview aur alerts"
      />

      {loading && <p>Loading dashboard...</p>}
      {error && <p style={{ color: "var(--color-danger)" }}>{error}</p>}

      {!loading && !error && (
        <>
          {/* Stat Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            <div style={statCardStyle}>
              <p className="medicine-meta">Total Medicines</p>
              <h2 style={{ color: "var(--color-heading)", fontSize: "1.8rem", marginTop: "0.25rem" }}>
                {totalMedicines}
              </h2>
            </div>

            <div style={statCardStyle}>
              <p className="medicine-meta">Total Stock Units</p>
              <h2 style={{ color: "var(--color-primary)", fontSize: "1.8rem", marginTop: "0.25rem" }}>
                {totalStock}
              </h2>
            </div>

            <div style={statCardStyle}>
              <p className="medicine-meta">Low Stock (≤ 10)</p>
              <h2
                style={{
                  color: lowStockItems.length > 0 ? "var(--color-danger)" : "#166534",
                  fontSize: "1.8rem",
                  marginTop: "0.25rem",
                }}
              >
                {lowStockItems.length}
              </h2>
            </div>

            <div style={statCardStyle}>
              <p className="medicine-meta">Expiring in 30 Days</p>
              <h2
                style={{
                  color: expiringSoonItems.length > 0 ? "#d97706" : "#166534",
                  fontSize: "1.8rem",
                  marginTop: "0.25rem",
                }}
              >
                {expiringSoonItems.length}
              </h2>
            </div>
          </div>

          {/* Low Stock Alerts List */}
          {lowStockItems.length > 0 && (
            <div
              style={{
                background: "var(--color-card-bg)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-card)",
                padding: "1.25rem",
                marginBottom: "1.5rem",
              }}
            >
              <h3 style={{ color: "var(--color-danger)", marginBottom: "0.75rem" }}>
                Low Stock Alerts
              </h3>
              <ul style={{ paddingLeft: "1.25rem", lineHeight: "1.8" }}>
                {lowStockItems.map((med) => (
                  <li key={med._id}>
                    <strong>{med.name}</strong> — Stock: {med.stock ?? 0}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Expiring Soon List */}
          {expiringSoonItems.length > 0 && (
            <div
              style={{
                background: "var(--color-card-bg)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-card)",
                padding: "1.25rem",
                marginBottom: "1.5rem",
              }}
            >
              <h3 style={{ color: "#d97706", marginBottom: "0.75rem" }}>
                Expiring Soon (Next 30 Days)
              </h3>
              <ul style={{ paddingLeft: "1.25rem", lineHeight: "1.8" }}>
                {expiringSoonItems.map((med) => (
                  <li key={med._id}>
                    <strong>{med.name}</strong> — Expiry: {med.expiryDate?.slice(0, 10)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quick Actions */}
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link
              to="/admin"
              style={{
                textDecoration: "none",
                padding: "0.65rem 1.25rem",
                background: "var(--color-primary)",
                color: "#fff",
                borderRadius: "8px",
                fontWeight: 600,
              }}
            >
              Manage Inventory
            </Link>
            <Link
              to="/admin/add"
              style={{
                textDecoration: "none",
                padding: "0.65rem 1.25rem",
                background: "#fff",
                color: "var(--color-primary)",
                border: "1px solid var(--color-primary)",
                borderRadius: "8px",
                fontWeight: 600,
              }}
            >
              + Add Medicine
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;