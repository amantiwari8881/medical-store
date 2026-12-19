import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMedicines } from "../modules/medical/services/medicineApi";
import { getBills } from "../modules/medical/services/billApi";

function Dashboard() {
  const [medicines, setMedicines] = useState([]);
  const [bills, setBills] = useState([]);
  const [donutMode, setDonutMode] = useState("amount"); // "amount" | "count"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [medsRes, billsRes] = await Promise.all([
          getMedicines(),
          getBills(),
        ]);
        setMedicines(medsRes.data || []);
        setBills(billsRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Dashboard data load nahi ho paya.");
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split("T")[0];

  const todayBills = bills.filter(
    (bill) => bill.createdAt && bill.createdAt.startsWith(todayStr)
  );
  const todaySales = todayBills.reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);
  const totalRevenue = bills.reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);
  const lowStockMeds = medicines.filter((m) => Number(m.stock) <= 10);
  const outOfStockCount = medicines.filter((m) => Number(m.stock) === 0).length;
  const totalStockUnits = medicines.reduce((sum, m) => sum + Number(m.stock || 0), 0);

  // Expiry calculation
  const sixtyDaysLater = new Date(today);
  sixtyDaysLater.setDate(today.getDate() + 60);

  const getExpiryDate = (med) => {
    const raw = med.expiryDate || med.expiry;
    if (!raw) return null;
    const d = new Date(raw);
    return isNaN(d.getTime()) ? null : d;
  };

  const expiredMeds = [];
  const expiringSoonMeds = [];

  medicines.forEach((med) => {
    const exp = getExpiryDate(med);
    if (!exp) return;
    if (exp < today) {
      expiredMeds.push({ ...med, _expDate: exp });
    } else if (exp <= sixtyDaysLater) {
      const daysLeft = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
      expiringSoonMeds.push({ ...med, _expDate: exp, daysLeft });
    }
  });

  // Payment breakdown (Amount & Count)
  const paymentStats = bills.reduce(
    (acc, bill) => {
      const mode = bill.paymentMode || "Cash";
      acc.amount[mode] = (acc.amount[mode] || 0) + Number(bill.grandTotal || 0);
      acc.count[mode] = (acc.count[mode] || 0) + 1;
      return acc;
    },
    {
      amount: { Cash: 0, UPI: 0, Card: 0 },
      count: { Cash: 0, UPI: 0, Card: 0 },
    }
  );

  const activeData = donutMode === "amount" ? paymentStats.amount : paymentStats.count;
  const activeTotal = donutMode === "amount" ? totalRevenue : bills.length;
  const safeTotal = activeTotal > 0 ? activeTotal : 1;

  const cashPct = Math.round((activeData.Cash / safeTotal) * 100);
  const upiPct = Math.round((activeData.UPI / safeTotal) * 100);
  const cardPct = Math.max(0, 100 - cashPct - upiPct);

  const donutGradient =
    activeTotal > 0
      ? `conic-gradient(
          #3b82f6 0% ${cashPct}%,
          #10b981 ${cashPct}% ${cashPct + upiPct}%,
          #f59e0b ${cashPct + upiPct}% 100%
        )`
      : `conic-gradient(#e5e7eb 0% 100%)`;

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "1rem 1.15rem",
    boxShadow: "0 2px 6px rgba(15, 23, 42, 0.03)",
  };

  const iconBoxStyle = (bg, color) => ({
    width: "34px",
    height: "34px",
    borderRadius: "8px",
    background: bg,
    color: color,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1rem",
    fontWeight: 700,
    marginBottom: "0.65rem",
  });

  if (loading) {
    return <p style={{ padding: "1.5rem", color: "#64748b" }}>Loading dashboard...</p>;
  }

  return (
    <div style={{ padding: "1.25rem 1.5rem", background: "#f4f6fb", minHeight: "100%" }}>
      {error && (
        <p style={{ color: "#dc2626", marginBottom: "1rem", fontWeight: 600 }}>
          {error}
        </p>
      )}

      {/* TOP 5 KPI CARDS — SINGLE ROW */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
          gap: "0.9rem",
          marginBottom: "1.25rem",
        }}
      >
        {/* 1. Today's Sales */}
        <div style={cardStyle}>
          <div style={iconBoxStyle("#eff6ff", "#2563eb")}>₹</div>
          <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 500 }}>
            Today&apos;s Sales
          </div>
          <div style={{ fontSize: "1.45rem", fontWeight: 700, color: "#0f172a", marginTop: "0.2rem" }}>
            ₹{todaySales.toFixed(2)}
          </div>
          <div style={{ fontSize: "0.74rem", color: "#10b981", marginTop: "0.2rem", fontWeight: 600 }}>
            ▲ {todayBills.length} bill(s) today
          </div>
        </div>

        {/* 2. Total Inventory */}
        <div style={cardStyle}>
          <div style={iconBoxStyle("#f0fdf4", "#16a34a")}>▤</div>
          <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 500 }}>
            Total Inventory
          </div>
          <div style={{ fontSize: "1.45rem", fontWeight: 700, color: "#0f172a", marginTop: "0.2rem" }}>
            {medicines.length}
          </div>
          <div style={{ fontSize: "0.74rem", color: "#16a34a", marginTop: "0.2rem", fontWeight: 600 }}>
            {totalStockUnits} total units in stock
          </div>
        </div>

        {/* 3. Total Bills */}
        <div style={cardStyle}>
          <div style={iconBoxStyle("#f5f3ff", "#7c3aed")}>#</div>
          <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 500 }}>
            Total Bills
          </div>
          <div style={{ fontSize: "1.45rem", fontWeight: 700, color: "#0f172a", marginTop: "0.2rem" }}>
            {bills.length}
          </div>
          <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "0.2rem" }}>
            All-time invoices
          </div>
        </div>

        {/* 4. Low Stock */}
        <div
          style={{
            ...cardStyle,
            borderColor: lowStockMeds.length > 0 ? "#fca5a5" : "#e5e7eb",
          }}
        >
          <div style={iconBoxStyle("#fef2f2", "#dc2626")}>!</div>
          <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 500 }}>
            Low Stock (≤10)
          </div>
          <div
            style={{
              fontSize: "1.45rem",
              fontWeight: 700,
              color: lowStockMeds.length > 0 ? "#dc2626" : "#16a34a",
              marginTop: "0.2rem",
            }}
          >
            {lowStockMeds.length}
          </div>
          <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "0.2rem" }}>
            {outOfStockCount} out of stock
          </div>
        </div>

        {/* 5. Expiry Alerts */}
        <div
          style={{
            ...cardStyle,
            borderColor:
              expiredMeds.length > 0
                ? "#fca5a5"
                : expiringSoonMeds.length > 0
                ? "#fcd34d"
                : "#e5e7eb",
          }}
        >
          <div style={iconBoxStyle("#fff7ed", "#ea580c")}>◷</div>
          <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 500 }}>
            Expiry Alerts (60d)
          </div>
          <div
            style={{
              fontSize: "1.45rem",
              fontWeight: 700,
              color:
                expiredMeds.length > 0
                  ? "#dc2626"
                  : expiringSoonMeds.length > 0
                  ? "#d97706"
                  : "#16a34a",
              marginTop: "0.2rem",
            }}
          >
            {expiredMeds.length + expiringSoonMeds.length}
          </div>
          <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "0.2rem" }}>
            {expiredMeds.length} expired • {expiringSoonMeds.length} soon
          </div>
        </div>
      </div>

      {/* MAIN 2-COLUMN SECTION */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.85fr) minmax(300px, 1fr)",
          gap: "1.15rem",
          alignItems: "stretch", // <-- yahan "start" ki jagah "stretch" karein
        }}
      >
        {/* LEFT: RECENT INVOICES */}
        <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.9rem",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "1.02rem", color: "#0f172a" }}>
              Recent Invoices
            </h3>
            <Link
              to="/admin/bills"
              style={{
                fontSize: "0.82rem",
                color: "#2563eb",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              View All →
            </Link>
          </div>

          {bills.length === 0 ? (
            <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
              Abhi tak koi bill generate nahi hua hai.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                <thead>
                  <tr style={{ background: "#f1f5f9", textAlign: "left", color: "#475569" }}>
                    <th style={{ padding: "0.6rem 0.75rem", borderRadius: "6px 0 0 6px" }}>Invoice</th>
                    <th style={{ padding: "0.6rem 0.75rem" }}>Customer</th>
                    <th style={{ padding: "0.6rem 0.75rem" }}>Payment</th>
                    <th style={{ padding: "0.6rem 0.75rem", textAlign: "right", borderRadius: "0 6px 6px 0" }}>
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bills.slice(0, 6).map((bill) => (
                    <tr key={bill._id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "0.68rem 0.75rem", fontWeight: 600, color: "#0f172a" }}>
                        {bill.invoiceNumber}
                      </td>
                      <td style={{ padding: "0.68rem 0.75rem", color: "#334155" }}>
                        {bill.customerName}
                      </td>
                      <td style={{ padding: "0.68rem 0.75rem" }}>
                        <span
                          style={{
                            padding: "0.18rem 0.55rem",
                            borderRadius: "999px",
                            fontSize: "0.74rem",
                            fontWeight: 600,
                            background:
                              bill.paymentMode === "UPI"
                                ? "#dcfce7"
                                : bill.paymentMode === "Card"
                                ? "#fef3c7"
                                : "#dbeafe",
                            color:
                              bill.paymentMode === "UPI"
                                ? "#166534"
                                : bill.paymentMode === "Card"
                                ? "#92400e"
                                : "#1e40af",
                          }}
                        >
                          {bill.paymentMode}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "0.68rem 0.75rem",
                          textAlign: "right",
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        ₹{Number(bill.grandTotal).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* RIGHT: PAYMENT DONUT (WITH AMOUNT/COUNT TOGGLE) + ACTION ALERTS */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
          {/* Combined Action Alerts (Low Stock + Expiry) */}
          <div style={{ ...cardStyle, flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
                gap: "0.5rem",
              }}
            >
              <h3 style={{ margin: 0, fontSize: "1rem", color: "#0f172a" }}>
                Payment Breakdown
              </h3>
              <div
                style={{
                  display: "flex",
                  background: "#f1f5f9",
                  borderRadius: "6px",
                  padding: "2px",
                  fontSize: "0.72rem",
                  fontWeight: 600,
                }}
              >
                <button
                  onClick={() => setDonutMode("amount")}
                  style={{
                    border: "none",
                    borderRadius: "5px",
                    padding: "0.25rem 0.55rem",
                    cursor: "pointer",
                    background: donutMode === "amount" ? "#fff" : "transparent",
                    color: donutMode === "amount" ? "#0f172a" : "#64748b",
                    boxShadow: donutMode === "amount" ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
                  }}
                >
                  Amount
                </button>
                <button
                  onClick={() => setDonutMode("count")}
                  style={{
                    border: "none",
                    borderRadius: "5px",
                    padding: "0.25rem 0.55rem",
                    cursor: "pointer",
                    background: donutMode === "count" ? "#fff" : "transparent",
                    color: donutMode === "count" ? "#0f172a" : "#64748b",
                    boxShadow: donutMode === "count" ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
                  }}
                >
                  Count
                </button>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1.1rem", flexWrap: "wrap" }}>
              <div
                style={{
                  width: "112px",
                  height: "112px",
                  borderRadius: "50%",
                  background: donutGradient,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: "70px",
                    height: "70px",
                    borderRadius: "50%",
                    background: "#fff",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                  }}
                >
                  <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0f172a" }}>
                    {donutMode === "amount" ? `₹${totalRevenue.toFixed(0)}` : bills.length}
                  </span>
                  <span style={{ fontSize: "0.6rem", color: "#64748b" }}>
                    {donutMode === "amount" ? "Total" : "Bills"}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.82rem", flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>
                    <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#3b82f6", marginRight: "6px" }} />
                    Cash ({cashPct}%)
                  </span>
                  <strong>
                    {donutMode === "amount" ? `₹${activeData.Cash.toFixed(0)}` : activeData.Cash}
                  </strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>
                    <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", marginRight: "6px" }} />
                    UPI ({upiPct}%)
                  </span>
                  <strong>
                    {donutMode === "amount" ? `₹${activeData.UPI.toFixed(0)}` : activeData.UPI}
                  </strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>
                    <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#f59e0b", marginRight: "6px" }} />
                    Card ({cardPct}%)
                  </span>
                  <strong>
                    {donutMode === "amount" ? `₹${activeData.Card.toFixed(0)}` : activeData.Card}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Combined Action Alerts (Low Stock + Expiry) */}
          <div style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.75rem",
              }}
            >
              <h3 style={{ margin: 0, fontSize: "1rem", color: "#0f172a" }}>
                Action Required
              </h3>
              <Link
                to="/admin"
                style={{ fontSize: "0.82rem", color: "#2563eb", fontWeight: 600, textDecoration: "none" }}
              >
                Manage →
              </Link>
            </div>
            {lowStockMeds.length === 0 && expiredMeds.length === 0 && expiringSoonMeds.length === 0 ? (
              <p style={{ color: "#16a34a", fontSize: "0.86rem", fontWeight: 600 }}>
                Sabhi medicines ka stock aur expiry bilkul sahi hai!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                {expiredMeds.slice(0, 3).map((med) => (
                  <div
                    key={`exp-${med._id}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "0.45rem 0.65rem",
                      background: "#fef2f2",
                      borderRadius: "6px",
                      fontSize: "0.82rem",
                    }}
                  >
                    <span style={{ color: "#991b1b", fontWeight: 500 }}>{med.name}</span>
                    <span style={{ color: "#dc2626", fontWeight: 700 }}>EXPIRED</span>
                  </div>
                ))}
                {lowStockMeds.slice(0, 4).map((med) => (
                  <div
                    key={`low-${med._id}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "0.45rem 0.65rem",
                      background: "#fef2f2",
                      borderRadius: "6px",
                      fontSize: "0.82rem",
                    }}
                  >
                    <span style={{ color: "#1e293b", fontWeight: 500 }}>{med.name}</span>
                    <span style={{ color: "#dc2626", fontWeight: 700 }}>
                      {med.stock === 0 ? "Out" : `${med.stock} left`}
                    </span>
                  </div>
                ))}
                {expiringSoonMeds.slice(0, 3).map((med) => (
                  <div
                    key={`soon-${med._id}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "0.45rem 0.65rem",
                      background: "#fffbeb",
                      borderRadius: "6px",
                      fontSize: "0.82rem",
                    }}
                  >
                    <span style={{ color: "#92400e", fontWeight: 500 }}>{med.name}</span>
                    <span style={{ color: "#d97706", fontWeight: 700 }}>{med.daysLeft}d left</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;