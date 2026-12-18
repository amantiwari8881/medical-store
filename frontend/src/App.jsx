import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Medicines from "./modules/medical/pages/Medicines";
import AddMedicine from "./modules/medical/pages/AddMedicine";

function App() {
  const linkStyle = ({ isActive }) => ({
    textDecoration: "none",
    padding: "0.5rem 1rem",
    borderRadius: "6px",
    fontWeight: 600,
    fontSize: "0.95rem",
    color: isActive ? "#fff" : "var(--color-heading)",
    backgroundColor: isActive ? "var(--color-primary)" : "transparent",
  });

  return (
    <BrowserRouter>
      {/* Common Top Navbar (ERP ke har module ke liye) */}
      <nav
        style={{
          background: "var(--color-card-bg)",
          borderBottom: "1px solid var(--color-border)",
          padding: "0.75rem 1rem",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <div style={{ fontWeight: 700, fontSize: "1.15rem", color: "var(--color-primary)" }}>
            MedERP
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <NavLink to="/" style={linkStyle} end>
              Medicines
            </NavLink>
            <NavLink to="/add" style={linkStyle}>
              + Add Medicine
            </NavLink>
          </div>
        </div>
      </nav>

      {/* Pages */}
      <Routes>
        <Route path="/" element={<Medicines />} />
        <Route path="/add" element={<AddMedicine />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;