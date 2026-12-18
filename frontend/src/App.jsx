import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Store from "./modules/medical/pages/Store";
import Medicines from "./modules/medical/pages/Medicines";
import AddMedicine from "./modules/medical/pages/AddMedicine";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import Billing from "./modules/medical/pages/Billing";

function App() {
  const { user, logout } = useAuth();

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
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <NavLink to="/" style={linkStyle} end>
              Store (User)
            </NavLink>

            {user?.role === "owner" && (
              <>
                <NavLink to="/admin/dashboard" style={linkStyle}>
                  Dashboard
                </NavLink>

                <NavLink to="/admin" style={linkStyle} end>
                  Inventory (Owner)
                </NavLink>

                <NavLink to="/admin/add" style={linkStyle}>
                  + Add Medicine
                </NavLink>

                <NavLink to="/admin/billing" style={linkStyle}>
                  Billing
                </NavLink>
              </>
            )}

            {user ? (
              <button
                onClick={logout}
                style={{
                  padding: "0.5rem 1rem",
                  background: "var(--color-danger)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  cursor: "pointer",
                }}
              >
                Logout ({user.name})
              </button>
            ) : (
              <>
                <NavLink to="/login" style={linkStyle}>
                  Login
                </NavLink>
                <NavLink to="/register" style={linkStyle}>
                  Register
                </NavLink>
              </>
            )}
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Store />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute ownerOnly>
              <Medicines />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/add"
          element={
            <ProtectedRoute ownerOnly>
              <AddMedicine />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute ownerOnly>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/billing"
          element={
            <ProtectedRoute ownerOnly>
              <Billing />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;