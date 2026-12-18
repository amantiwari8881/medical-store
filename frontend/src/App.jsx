import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Store from "./modules/medical/pages/Store";
import Medicines from "./modules/medical/pages/Medicines";
import AddMedicine from "./modules/medical/pages/AddMedicine";
import Dashboard from "./pages/Dashboard";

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
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>

            <NavLink to="/" style={linkStyle} end>
              Store (User)
            </NavLink>

            <NavLink to="/admin/dashboard" style={linkStyle}>
              Dashboard
            </NavLink>

            <NavLink to="/admin" style={linkStyle} end>
              Inventory (Owner)
            </NavLink>

            <NavLink to="/admin/add" style={linkStyle}>
              + Add Medicine
            </NavLink>

          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Store />} />
        <Route path="/admin" element={<Medicines />} />
        <Route path="/admin/add" element={<AddMedicine />} />
        <Route path="/admin/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;