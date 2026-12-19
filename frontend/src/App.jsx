import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import Store from "./modules/medical/pages/Store";
import Medicines from "./modules/medical/pages/Medicines";
import AddMedicine from "./modules/medical/pages/AddMedicine";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import Billing from "./modules/medical/pages/Billing";
import BillHistory from "./modules/medical/pages/BillHistory";
import BillSettings from "./modules/medical/pages/BillSettings";

function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  // true = full sidebar (255px), false = mini icon-only sidebar (76px)
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Accordion state: tracks which navigation groups are expanded
  const [openGroups, setOpenGroups] = useState({
    inventory: false,
    billing: true,
  });

  // Auto-collapse sidebar to mini icon mode on All Medicines (/admin)
  useEffect(() => {
    if (location.pathname === "/admin") {
      setSidebarOpen(false);
    } else {
      setSidebarOpen(true);
    }
  }, [location.pathname]);

  const allExpanded = openGroups.inventory && openGroups.billing;

  // Exclusive accordion: opening one group closes the other
  const toggleGroup = (key) => {
    if (!sidebarOpen) {
      setSidebarOpen(true);
      setOpenGroups({
        inventory: key === "inventory",
        billing: key === "billing",
      });
      return;
    }
    setOpenGroups((prev) => ({
      inventory: key === "inventory" ? !prev.inventory : false,
      billing: key === "billing" ? !prev.billing : false,
    }));
  };

  const toggleExpandAll = () => {
    const next = !allExpanded;
    setOpenGroups({ inventory: next, billing: next });
  };

  const getPageTitle = () => {
    switch (location.pathname) {
      case "/admin/dashboard":
        return "Dashboard";
      case "/admin":
        return "All Medicines";
      case "/admin/add":
        return "Add Medicine";
      case "/admin/billing":
        return "Generate Bill";
      case "/admin/bills":
        return "All Bills";
      case "/login":
        return "Login";
      case "/register":
        return "Register";
      case "/admin/bill-settings":
        return "Bill Format";
      default:
        return "Customer Store";
    }
  };

  // Pill style adapts between full-width pill and circular icon button
  const pillStyle = (isActive = false) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: sidebarOpen ? "space-between" : "center",
    width: sidebarOpen ? "100%" : "46px",
    height: sidebarOpen ? "auto" : "46px",
    margin: sidebarOpen ? "0" : "0 auto",
    textDecoration: "none",
    padding: sidebarOpen ? "0.72rem 1rem" : "0",
    borderRadius: "999px",
    fontWeight: 600,
    fontSize: "0.92rem",
    color: "#0b1a4b",
    backgroundColor: isActive ? "#dbeafe" : "#ffffff",
    border: "none",
    cursor: "pointer",
    boxSizing: "border-box",
    transition: "all 0.2s ease",
  });

  const subLinkStyle = ({ isActive }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    textDecoration: "none",
    padding: "0.6rem 1.05rem",
    fontSize: "0.88rem",
    fontWeight: isActive ? 700 : 500,
    color: isActive ? "#0b1a4b" : "#3b5998",
    backgroundColor: isActive ? "#eef2ff" : "transparent",
    borderTop: "1px solid #eef2f6",
    borderRadius: "0 0 12px 12px",
  });

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "G";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f4f6fb" }}>
      {/* LEFT DEEP NAVY SIDEBAR (FULL OR MINI ICON-ONLY) */}
      <aside
        className="no-print"
        style={{
          width: sidebarOpen ? "255px" : "76px",
          padding: sidebarOpen ? "1.25rem 1rem" : "1.25rem 0.5rem",
          overflow: "hidden",
          background: "linear-gradient(180deg, #07123a 0%, #0b1a4b 60%, #102a71 100%)",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexShrink: 0,
          transition: "width 0.3s ease, padding 0.3s ease",
        }}
      >
        <div>
          {/* Brand Logo */}
          <div
            style={{
              fontWeight: 800,
              fontSize: sidebarOpen ? "1.5rem" : "1.6rem",
              letterSpacing: "0.5px",
              color: "#ffffff",
              padding: sidebarOpen ? "0 0.5rem 1.1rem 0.5rem" : "0 0 1.25rem 0",
              textAlign: sidebarOpen ? "left" : "center",
              whiteSpace: "nowrap",
            }}
          >
            {sidebarOpen ? (
              <>
                Med<span style={{ color: "#38bdf8" }}>ERP</span>
              </>
            ) : (
              <span style={{ color: "#38bdf8" }}>M</span>
            )}
          </div>

          {/* Expand All Toggle (only visible when sidebar is expanded) */}
          {sidebarOpen && user?.role === "owner" && (
            <div
              onClick={toggleExpandAll}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 0.4rem 1rem 0.4rem",
                cursor: "pointer",
                fontSize: "0.82rem",
                fontWeight: 600,
                color: "#e2e8f0",
                whiteSpace: "nowrap",
              }}
            >
              <span>Expand all</span>
              <div
                style={{
                  width: "38px",
                  height: "20px",
                  borderRadius: "999px",
                  border: "1.5px solid #cbd5e1",
                  background: allExpanded ? "#38bdf8" : "transparent",
                  position: "relative",
                  transition: "background 0.2s",
                }}
              >
                <div
                  style={{
                    width: "14px",
                    height: "14px",
                    borderRadius: "50%",
                    background: "#ffffff",
                    position: "absolute",
                    top: "1.5px",
                    left: allExpanded ? "20px" : "2px",
                    transition: "left 0.2s",
                  }}
                />
              </div>
            </div>
          )}

          {/* Navigation Groups */}
          <nav style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {user?.role === "owner" && (
              <>
                {/* 1. Dashboard */}
                <NavLink
                  to="/admin/dashboard"
                  title="Dashboard"
                  style={({ isActive }) => pillStyle(isActive)}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                    <span style={{ fontSize: "1.1rem" }}>📊</span>
                    {sidebarOpen && <span>Dashboard</span>}
                  </span>
                  {sidebarOpen && <span>›</span>}
                </NavLink>

                {/* 2. Inventory Group */}
                <div
                  style={{
                    background: sidebarOpen ? "#ffffff" : "transparent",
                    borderRadius: "18px",
                    overflow: "hidden",
                    transition: "all 0.3s ease",
                  }}
                >
                  <button
                    onClick={() => toggleGroup("inventory")}
                    title="Inventory"
                    style={pillStyle(
                      !sidebarOpen &&
                        (location.pathname === "/admin" || location.pathname === "/admin/add")
                    )}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                      <span style={{ fontSize: "1.1rem" }}>💊</span>
                      {sidebarOpen && <span>Inventory</span>}
                    </span>
                    {sidebarOpen && (
                      <span className={`accordion-arrow ${openGroups.inventory ? "open" : ""}`}>
                        ›
                      </span>
                    )}
                  </button>
                  {sidebarOpen && (
                    <div className={`accordion-content ${openGroups.inventory ? "open" : ""}`}>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <NavLink to="/admin" end style={subLinkStyle}>
                          <span>All Medicines</span>
                          <span>›</span>
                        </NavLink>
                        <NavLink to="/admin/add" style={subLinkStyle}>
                          <span>Add Medicine</span>
                          <span>›</span>
                        </NavLink>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Billing Group */}
                <div
                  style={{
                    background: sidebarOpen ? "#ffffff" : "transparent",
                    borderRadius: "18px",
                    overflow: "hidden",
                    transition: "all 0.3s ease",
                  }}
                >
                  <button
                    onClick={() => toggleGroup("billing")}
                    title="Billing"
                    style={pillStyle(
                      !sidebarOpen && location.pathname.startsWith("/admin/bill")
                    )}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                      <span style={{ fontSize: "1.1rem" }}>🧾</span>
                      {sidebarOpen && <span>Billing</span>}
                    </span>
                    {sidebarOpen && (
                      <span className={`accordion-arrow ${openGroups.billing ? "open" : ""}`}>
                        ›
                      </span>
                    )}
                  </button>
                  {sidebarOpen && (
                    <div className={`accordion-content ${openGroups.billing ? "open" : ""}`}>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <NavLink to="/admin/billing" style={subLinkStyle}>
                          <span>Generate Bill</span>
                          <span>›</span>
                        </NavLink>
                        <NavLink to="/admin/bills" style={subLinkStyle}>
                          <span>All Bills</span>
                          <span>›</span>
                        </NavLink>
                        <NavLink to="/admin/bill-settings" style={subLinkStyle}>
                          <span>Bill Format</span>
                          <span>›</span>
                        </NavLink>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* 4. Customer Store */}
            <NavLink
              to="/"
              end
              title="Customer Store"
              style={({ isActive }) => pillStyle(isActive)}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                <span style={{ fontSize: "1.1rem" }}>🏪</span>
                {sidebarOpen && <span>Customer Store</span>}
              </span>
              {sidebarOpen && <span>›</span>}
            </NavLink>

            {!user && (
              <>
                <NavLink
                  to="/login"
                  title="Login"
                  style={({ isActive }) => pillStyle(isActive)}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                    <span style={{ fontSize: "1.1rem" }}>🔑</span>
                    {sidebarOpen && <span>Login</span>}
                  </span>
                  {sidebarOpen && <span>›</span>}
                </NavLink>
                <NavLink
                  to="/register"
                  title="Register"
                  style={({ isActive }) => pillStyle(isActive)}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                    <span style={{ fontSize: "1.1rem" }}>📝</span>
                    {sidebarOpen && <span>Register</span>}
                  </span>
                  {sidebarOpen && <span>›</span>}
                </NavLink>
              </>
            )}
          </nav>
        </div>

        {/* Bottom Logout Button */}
        {user && (
          <button
            onClick={logout}
            title="Logout"
            style={{
              width: sidebarOpen ? "100%" : "44px",
              height: sidebarOpen ? "auto" : "44px",
              margin: sidebarOpen ? "1.5rem 0 0 0" : "1.5rem auto 0 auto",
              padding: sidebarOpen ? "0.65rem 1rem" : "0",
              background: "rgba(239, 68, 68, 0.16)",
              color: "#fecaca",
              border: "1px solid rgba(239, 68, 68, 0.45)",
              borderRadius: "999px",
              fontWeight: 600,
              fontSize: "0.95rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              whiteSpace: "nowrap",
            }}
          >
            <span>⏻</span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        )}
      </aside>

      {/* RIGHT MAIN AREA (TOPBAR + CONTENT) */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header
          className="no-print"
          style={{
            height: "64px",
            background: "#ffffff",
            borderBottom: "1px solid #e5e7eb",
            padding: "0 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Left: Sidebar Toggle Button + Page Title */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button
              onClick={() => setSidebarOpen((prev) => !prev)}
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              style={{
                background: "#f1f5f9",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                width: "34px",
                height: "34px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.1rem",
                color: "#0b1a4b",
                cursor: "pointer",
              }}
            >
              ☰
            </button>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#0b1a4b" }}>
              {getPageTitle()}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ textAlign: "right", lineHeight: 1.2 }}>
              <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "#0f172a" }}>
                {user ? user.name : "Guest User"}
              </div>
              <div style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "capitalize" }}>
                {user ? user.role : "Visitor"}
              </div>
            </div>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "#0b1a4b",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.95rem",
              }}
            >
              {userInitial}
            </div>
          </div>
        </header>

        <main style={{ flex: 1, overflowY: "auto" }}>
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
            <Route
              path="/admin/bills"
              element={
                <ProtectedRoute ownerOnly>
                  <BillHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/bill-settings"
              element={
                <ProtectedRoute ownerOnly>
                  <BillSettings />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;