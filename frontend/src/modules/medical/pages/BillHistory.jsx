import { useEffect, useState } from "react";
import PageHeading from "../../../components/PageHeading";
import { getBills, getStoreSettings } from "../services/billApi";

function BillHistory() {
  const [bills, setBills] = useState([]);
  const [settings, setSettings] = useState({
    storeName: "MedERP Pharmacy",
    address: "",
    phone: "",
    gstin: "",
    drugLicense: "",
    footerNote: "Thank you! Get well soon.",
  });

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all"); // all | today | week | custom
  const [customDate, setCustomDate] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All"); // All | Cash | UPI | Card

  const [selectedBill, setSelectedBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [billsRes, settingsRes] = await Promise.all([
          getBills(),
          getStoreSettings(),
        ]);
        setBills(billsRes.data || []);
        if (settingsRes.data) setSettings(settingsRes.data);
      } catch (err) {
        setError(err.response?.data?.message || "Bill history load nahi ho payi.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Local date string (YYYY-MM-DD) helper
  const toLocalDateStr = (dateObj) => {
    const d = new Date(dateObj);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const todayStr = toLocalDateStr(new Date());
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setHours(0, 0, 0, 0);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  // Combined filtering (Search + Date + Payment Mode)
  const filteredBills = bills.filter((bill) => {
    // 1. Search filter
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      bill.invoiceNumber?.toLowerCase().includes(q) ||
      bill.customerName?.toLowerCase().includes(q) ||
      bill.customerPhone?.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    // 2. Payment Mode filter
    if (paymentFilter !== "All" && (bill.paymentMode || "Cash") !== paymentFilter) {
      return false;
    }

    // 3. Date filter
    if (dateFilter !== "all" && bill.createdAt) {
      const billDate = new Date(bill.createdAt);
      const billDateStr = toLocalDateStr(billDate);

      if (dateFilter === "today" && billDateStr !== todayStr) return false;
      if (dateFilter === "week" && billDate < sevenDaysAgo) return false;
      if (dateFilter === "custom" && customDate && billDateStr !== customDate) {
        return false;
      }
    }

    return true;
  });

  // Filtered Summary Stats
  const filteredTotalAmount = filteredBills.reduce(
    (sum, bill) => sum + Number(bill.grandTotal || 0),
    0
  );

  const resetFilters = () => {
    setSearch("");
    setDateFilter("all");
    setCustomDate("");
    setPaymentFilter("All");
  };

  const pillStyle = (active, activeColor = "#0b1a4b") => ({
    padding: "0.42rem 0.9rem",
    borderRadius: "999px",
    border: active ? `1px solid ${activeColor}` : "1px solid #cbd5e1",
    background: active ? activeColor : "#fff",
    color: active ? "#fff" : "#334155",
    fontWeight: 600,
    fontSize: "0.82rem",
    cursor: "pointer",
    transition: "all 0.2s ease",
  });

  return (
    <div style={{ maxWidth: "1100px", margin: "1.25rem auto", padding: "0 1.25rem" }}>
      <div className="no-print">
        <PageHeading
          title="All Bills & History"
          subtitle="Date aur payment mode ke hisaab se bills filter karein, total sale dekhein aur re-print karein"
        />

        {error && (
          <p style={{ color: "#dc2626", margin: "0.75rem 0", fontWeight: 600 }}>
            {error}
          </p>
        )}

        {/* FILTER & SUMMARY CARD */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "1.15rem",
            marginBottom: "1.25rem",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
            display: "flex",
            flexDirection: "column",
            gap: "0.9rem",
          }}
        >
          {/* Search + Reset */}
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Search by Invoice No. (INV-2026...), Customer Name, or Phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: 1,
                minWidth: "240px",
                padding: "0.62rem 0.9rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "0.92rem",
              }}
            />
            {(search || dateFilter !== "all" || paymentFilter !== "All" || customDate) && (
              <button
                onClick={resetFilters}
                style={{
                  padding: "0.6rem 1rem",
                  background: "#f1f5f9",
                  color: "#334155",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                }}
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Date & Payment Filter Pills */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.85rem",
            }}
          >
            {/* Date Filters */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#64748b", marginRight: "0.2rem" }}>
                Date:
              </span>
              <button onClick={() => setDateFilter("all")} style={pillStyle(dateFilter === "all")}>
                All
              </button>
              <button onClick={() => setDateFilter("today")} style={pillStyle(dateFilter === "today")}>
                Today
              </button>
              <button onClick={() => setDateFilter("week")} style={pillStyle(dateFilter === "week")}>
                This Week
              </button>
              <button onClick={() => setDateFilter("custom")} style={pillStyle(dateFilter === "custom")}>
                Custom Date
              </button>
              {dateFilter === "custom" && (
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  style={{
                    padding: "0.35rem 0.6rem",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    fontSize: "0.85rem",
                  }}
                />
              )}
            </div>

            {/* Payment Filters */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#64748b", marginRight: "0.2rem" }}>
                Payment:
              </span>
              <button
                onClick={() => setPaymentFilter("All")}
                style={pillStyle(paymentFilter === "All", "#0b1a4b")}
              >
                All
              </button>
              <button
                onClick={() => setPaymentFilter("Cash")}
                style={pillStyle(paymentFilter === "Cash", "#2563eb")}
              >
                Cash
              </button>
              <button
                onClick={() => setPaymentFilter("UPI")}
                style={pillStyle(paymentFilter === "UPI", "#10b981")}
              >
                UPI
              </button>
              <button
                onClick={() => setPaymentFilter("Card")}
                style={pillStyle(paymentFilter === "Card", "#d97706")}
              >
                Card
              </button>
            </div>
          </div>

          {/* Filtered Summary Strip */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.5rem",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "0.65rem 1rem",
              fontSize: "0.9rem",
            }}
          >
            <span style={{ color: "#475569", fontWeight: 600 }}>
              Showing <strong>{filteredBills.length}</strong> bill(s)
              {dateFilter === "today" && " for Today"}
              {dateFilter === "week" && " for Last 7 Days"}
              {dateFilter === "custom" && customDate && ` for ${customDate}`}
              {paymentFilter !== "All" && ` (${paymentFilter})`}
            </span>
            <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "#0b1a4b" }}>
              Filtered Total: ₹{filteredTotalAmount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Bills Table */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "1rem",
            overflowX: "auto",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
          }}
        >
          {loading ? (
            <p style={{ color: "#64748b" }}>Loading bills...</p>
          ) : filteredBills.length === 0 ? (
            <p style={{ color: "#64748b", padding: "0.5rem 0" }}>
              Is filter mein koi bill nahi mila.
            </p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ background: "#f1f5f9", textAlign: "left", color: "#475569" }}>
                  <th style={{ padding: "0.65rem 0.75rem", borderRadius: "6px 0 0 6px" }}>Invoice No.</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Date &amp; Time</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Customer</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Payment</th>
                  <th style={{ padding: "0.65rem 0.75rem", textAlign: "right" }}>Total (₹)</th>
                  <th style={{ padding: "0.65rem 0.75rem", textAlign: "center", borderRadius: "0 6px 6px 0" }}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((bill) => (
                  <tr key={bill._id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "0.7rem 0.75rem", fontWeight: 600, color: "#0f172a" }}>
                      {bill.invoiceNumber}
                    </td>
                    <td style={{ padding: "0.7rem 0.75rem", fontSize: "0.85rem", color: "#475569" }}>
                      {new Date(bill.createdAt).toLocaleString()}
                    </td>
                    <td style={{ padding: "0.7rem 0.75rem" }}>
                      <div style={{ fontWeight: 500, color: "#1e293b" }}>{bill.customerName}</div>
                      {bill.customerPhone && (
                        <div style={{ fontSize: "0.78rem", color: "#64748b" }}>{bill.customerPhone}</div>
                      )}
                    </td>
                    <td style={{ padding: "0.7rem 0.75rem" }}>
                      <span
                        style={{
                          padding: "0.2rem 0.55rem",
                          borderRadius: "999px",
                          fontSize: "0.75rem",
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
                    <td style={{ padding: "0.7rem 0.75rem", textAlign: "right", fontWeight: 700, color: "#0b1a4b" }}>
                      ₹{Number(bill.grandTotal).toFixed(2)}
                    </td>
                    <td style={{ padding: "0.7rem 0.75rem", textAlign: "center" }}>
                      <button
                        onClick={() => setSelectedBill(bill)}
                        style={{
                          padding: "0.35rem 0.85rem",
                          background: "#0b1a4b",
                          color: "#fff",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontWeight: 600,
                          fontSize: "0.82rem",
                        }}
                      >
                        View / Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Selected Bill Invoice Preview (1-Page Clean Print) */}
      {selectedBill && (
        <div
          className="printable-invoice"
          style={{
            background: "#fff",
            border: "2px solid #222",
            borderRadius: "8px",
            padding: "1.5rem",
            marginTop: "1.5rem",
          }}
        >
          <div className="no-print" style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              onClick={() => setSelectedBill(null)}
              style={{
                padding: "0.3rem 0.7rem",
                background: "#eee",
                border: "1px solid #ccc",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>

          <div
            style={{
              textAlign: "center",
              borderBottom: "1px dashed #999",
              paddingBottom: "0.75rem",
              marginBottom: "1rem",
            }}
          >
            <h2 style={{ margin: 0 }}>{settings.storeName}</h2>
            {settings.address && <p style={{ margin: "0.2rem 0" }}>{settings.address}</p>}
            <p style={{ margin: "0.2rem 0", fontSize: "0.9rem" }}>
              {settings.phone && `Phone: ${settings.phone}`}
              {settings.gstin && ` | GSTIN: ${settings.gstin}`}
              {settings.drugLicense && ` | DL: ${settings.drugLicense}`}
            </p>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: "1rem" }}>
            <div>
              <div><strong>Invoice:</strong> {selectedBill.invoiceNumber}</div>
              <div><strong>Customer:</strong> {selectedBill.customerName}</div>
              {selectedBill.customerPhone && (
                <div><strong>Phone:</strong> {selectedBill.customerPhone}</div>
              )}
            </div>
            <div style={{ textAlign: "right" }}>
              <div><strong>Date:</strong> {new Date(selectedBill.createdAt).toLocaleString()}</div>
              <div><strong>Payment:</strong> {selectedBill.paymentMode}</div>
            </div>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1rem" }}>
            <thead>
              <tr style={{ borderTop: "1px solid #000", borderBottom: "1px solid #000", textAlign: "left" }}>
                <th style={{ padding: "0.4rem" }}>Item</th>
                <th style={{ padding: "0.4rem" }}>Rate</th>
                <th style={{ padding: "0.4rem" }}>Qty</th>
                <th style={{ padding: "0.4rem" }}>Disc%</th>
                <th style={{ padding: "0.4rem", textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {selectedBill.items.map((it, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "0.4rem" }}>{it.name}</td>
                  <td style={{ padding: "0.4rem" }}>₹{it.price}</td>
                  <td style={{ padding: "0.4rem" }}>{it.quantity}</td>
                  <td style={{ padding: "0.4rem" }}>{it.discountPercent}%</td>
                  <td style={{ padding: "0.4rem", textAlign: "right" }}>
                    ₹{Number(it.lineTotal).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ textAlign: "right", borderTop: "1px solid #000", paddingTop: "0.5rem" }}>
            <div>Subtotal: ₹{Number(selectedBill.subTotal).toFixed(2)}</div>
            <div>
              Discount ({selectedBill.overallDiscountPercent}%): -₹
              {Number(selectedBill.discountAmount).toFixed(2)}
            </div>
            <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>
              Grand Total: ₹{Number(selectedBill.grandTotal).toFixed(2)}
            </div>
          </div>

          {settings.footerNote && (
            <p style={{ textAlign: "center", marginTop: "1rem", fontStyle: "italic", fontSize: "0.9rem" }}>
              {settings.footerNote}
            </p>
          )}

          <div className="no-print" style={{ textAlign: "center", marginTop: "1rem" }}>
            <button
              onClick={() => window.print()}
              style={{
                padding: "0.55rem 1.25rem",
                background: "#111",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Print Invoice
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default BillHistory;