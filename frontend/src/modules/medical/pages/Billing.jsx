import { useEffect, useState } from "react";
import PageHeading from "../../../components/PageHeading";
import { getMedicines } from "../services/medicineApi";
import {
  getStoreSettings,
  updateStoreSettings,
  createBill,
} from "../services/billApi";

function Billing() {
  const [settings, setSettings] = useState({
    storeName: "MedERP Pharmacy",
    address: "",
    phone: "",
    email: "",
    gstin: "",
    drugLicense: "",
    footerNote: "Thank you! Get well soon.",
  });
  const [showSettings, setShowSettings] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [overallDiscount, setOverallDiscount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [items, setItems] = useState([]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [generatedBill, setGeneratedBill] = useState(null);
  const [loading, setLoading] = useState(false);

  // Store settings load karein
  useEffect(() => {
    getStoreSettings()
      .then((res) => setSettings(res.data))
      .catch(() => setError("Store settings load nahi ho payi."));
  }, []);

  // Type karte hi medicines search karein (autocomplete)
  useEffect(() => {
    const q = searchTerm.trim();
    if (q.length < 1) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await getMedicines(q);
        // Sirf in-stock medicines dikhayein
        setSuggestions(res.data.filter((m) => m.stock > 0));
      } catch {
        setSuggestions([]);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await updateStoreSettings(settings);
      setSettings(res.data.settings);
      setMessage("Bill header settings update ho gayi!");
      setShowSettings(false);
    } catch (err) {
      setError(err.response?.data?.message || "Settings update failed.");
    }
  };

  const addMedicineToBill = (med) => {
    const exists = items.find((i) => i.medicineId === med._id);
    if (exists) {
      setError(`${med.name} pehle se bill mein added hai. Quantity badha lein.`);
      return;
    }
    setError("");
    setItems([
      ...items,
      {
        medicineId: med._id,
        name: med.name,
        price: med.price,
        maxStock: med.stock,
        quantity: 1,
        discountPercent: 0,
      },
    ]);
    setSearchTerm("");
    setSuggestions([]);
  };

  const updateItem = (medicineId, field, value) => {
    setItems(
      items.map((item) => {
        if (item.medicineId !== medicineId) return item;
        return { ...item, [field]: value };
      })
    );
  };

  const removeItem = (medicineId) => {
    setItems(items.filter((i) => i.medicineId !== medicineId));
  };

  // Live calculations
  const calcLineTotal = (item) => {
    const gross = Number(item.price) * Number(item.quantity || 0);
    const disc = (gross * Number(item.discountPercent || 0)) / 100;
    return gross - disc;
  };

  const subTotal = items.reduce((sum, item) => sum + calcLineTotal(item), 0);
  const overallDiscAmt = (subTotal * Number(overallDiscount || 0)) / 100;
  const grandTotal = subTotal - overallDiscAmt;

  const handleGenerateBill = async () => {
    if (items.length === 0) {
      setError("Kam se kam 1 medicine add karein.");
      return;
    }
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const payload = {
        customerName,
        customerPhone,
        paymentMode,
        overallDiscountPercent: Number(overallDiscount || 0),
        items: items.map((i) => ({
          medicineId: i.medicineId,
          name: i.name,
          quantity: Number(i.quantity),
          discountPercent: Number(i.discountPercent || 0),
        })),
      };
      const res = await createBill(payload);
      setGeneratedBill(res.data.bill);
      setMessage(res.data.message);
      setItems([]);
      setCustomerName("");
      setCustomerPhone("");
      setOverallDiscount(0);
    } catch (err) {
      setError(err.response?.data?.message || "Bill generate nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.55rem",
    borderRadius: "6px",
    border: "1px solid var(--color-border)",
    fontSize: "0.95rem",
  };

  return (
    <div className="container" style={{ maxWidth: "1000px", margin: "1.5rem auto", padding: "0 1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
        <PageHeading title="Medical Billing" subtitle="Bill banayein, discount lagayein aur print karein" />
        <button
          onClick={() => setShowSettings(!showSettings)}
          style={{
            padding: "0.55rem 1rem",
            background: "var(--color-card-bg)",
            border: "1px solid var(--color-border)",
            borderRadius: "6px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {showSettings ? "Close Settings" : "Edit Bill Header"}
        </button>
      </div>

      {message && <p style={{ color: "green", margin: "0.75rem 0", fontWeight: 600 }}>{message}</p>}
      {error && <p style={{ color: "var(--color-danger)", margin: "0.75rem 0", fontWeight: 600 }}>{error}</p>}

      {/* STORE HEADER SETTINGS FORM */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          style={{
            background: "var(--color-card-bg)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-card)",
            padding: "1.25rem",
            marginBottom: "1.5rem",
          }}
        >
          <h3 style={{ marginBottom: "1rem" }}>Bill Header Details (Edit Store Info)</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
            <div>
              <label>Store Name</label>
              <input
                style={inputStyle}
                value={settings.storeName || ""}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                required
              />
            </div>
            <div>
              <label>Phone</label>
              <input
                style={inputStyle}
                value={settings.phone || ""}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              />
            </div>
            <div>
              <label>Address</label>
              <input
                style={inputStyle}
                value={settings.address || ""}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              />
            </div>
            <div>
              <label>GSTIN</label>
              <input
                style={inputStyle}
                value={settings.gstin || ""}
                onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
              />
            </div>
            <div>
              <label>Drug License No.</label>
              <input
                style={inputStyle}
                value={settings.drugLicense || ""}
                onChange={(e) => setSettings({ ...settings, drugLicense: e.target.value })}
              />
            </div>
            <div>
              <label>Footer Note</label>
              <input
                style={inputStyle}
                value={settings.footerNote || ""}
                onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
              />
            </div>
          </div>
          <button
            type="submit"
            style={{
              marginTop: "1rem",
              padding: "0.6rem 1.2rem",
              background: "var(--color-primary)",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Save Header Settings
          </button>
        </form>
      )}

      {/* BILLING BUILDER */}
      <div
        style={{
          background: "var(--color-card-bg)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-card)",
          padding: "1.25rem",
          marginBottom: "1.5rem",
        }}
      >
        {/* Customer Details */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", marginBottom: "1rem" }}>
          <div>
            <label>Customer Name</label>
            <input
              style={inputStyle}
              placeholder="Walk-in Customer"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>
          <div>
            <label>Customer Phone</label>
            <input
              style={inputStyle}
              placeholder="9876543210"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
          </div>
          <div>
            <label>Payment Mode</label>
            <select
              style={inputStyle}
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>
          </div>
        </div>

        {/* Medicine Search Autocomplete */}
        <div style={{ position: "relative", marginBottom: "1.25rem" }}>
          <label>Medicine Search (Type naam ya salt)</label>
          <input
            style={inputStyle}
            placeholder="e.g., Para, Dolo, Azith..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {suggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "#fff",
                border: "1px solid var(--color-border)",
                borderRadius: "6px",
                zIndex: 10,
                maxHeight: "220px",
                overflowY: "auto",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            >
              {suggestions.map((med) => (
                <div
                  key={med._id}
                  onClick={() => addMedicineToBill(med)}
                  style={{
                    padding: "0.6rem 0.9rem",
                    cursor: "pointer",
                    borderBottom: "1px solid #eee",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    <strong>{med.name}</strong> {med.salt ? `(${med.salt})` : ""}
                  </span>
                  <span>
                    ₹{med.price} | Stock: {med.stock}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Items Table */}
        {items.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1rem" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--color-border)", textAlign: "left" }}>
                  <th style={{ padding: "0.5rem" }}>Medicine</th>
                  <th style={{ padding: "0.5rem" }}>Price (₹)</th>
                  <th style={{ padding: "0.5rem" }}>Qty</th>
                  <th style={{ padding: "0.5rem" }}>Disc %</th>
                  <th style={{ padding: "0.5rem" }}>Total (₹)</th>
                  <th style={{ padding: "0.5rem" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.medicineId} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "0.5rem" }}>
                      {item.name}
                      <div style={{ fontSize: "0.75rem", color: "#666" }}>Stock: {item.maxStock}</div>
                    </td>
                    <td style={{ padding: "0.5rem" }}>₹{item.price}</td>
                    <td style={{ padding: "0.5rem" }}>
                      <input
                        type="number"
                        min={1}
                        max={item.maxStock}
                        value={item.quantity}
                        onChange={(e) => updateItem(item.medicineId, "quantity", e.target.value)}
                        style={{ width: "70px", padding: "0.35rem" }}
                      />
                    </td>
                    <td style={{ padding: "0.5rem" }}>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={item.discountPercent}
                        onChange={(e) => updateItem(item.medicineId, "discountPercent", e.target.value)}
                        style={{ width: "70px", padding: "0.35rem" }}
                      />
                    </td>
                    <td style={{ padding: "0.5rem", fontWeight: 600 }}>
                      ₹{calcLineTotal(item).toFixed(2)}
                    </td>
                    <td style={{ padding: "0.5rem" }}>
                      <button
                        onClick={() => removeItem(item.medicineId)}
                        style={{
                          padding: "0.3rem 0.6rem",
                          background: "var(--color-danger)",
                          color: "#fff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals & Generate Button */}
            <div style={{ display: "flex", justifyContent: "flex-end", flexDirection: "column", alignItems: "flex-end", gap: "0.4rem" }}>
              <div>Subtotal: <strong>₹{subTotal.toFixed(2)}</strong></div>
              <div>
                Overall Discount (%):{" "}
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={overallDiscount}
                  onChange={(e) => setOverallDiscount(e.target.value)}
                  style={{ width: "70px", padding: "0.3rem", marginLeft: "0.4rem" }}
                />{" "}
                (-₹{overallDiscAmt.toFixed(2)})
              </div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-primary)" }}>
                Grand Total: ₹{grandTotal.toFixed(2)}
              </div>

              <button
                onClick={handleGenerateBill}
                disabled={loading}
                style={{
                  marginTop: "0.5rem",
                  padding: "0.7rem 1.5rem",
                  background: "var(--color-primary)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  fontWeight: 700,
                  fontSize: "1rem",
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "Generating..." : "Generate Bill & Update Stock"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* PRINTABLE INVOICE PREVIEW */}
      {generatedBill && (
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
          <div style={{ textAlign: "center", borderBottom: "1px dashed #999", paddingBottom: "0.75rem", marginBottom: "1rem" }}>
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
              <div><strong>Invoice:</strong> {generatedBill.invoiceNumber}</div>
              <div><strong>Customer:</strong> {generatedBill.customerName}</div>
              {generatedBill.customerPhone && <div><strong>Phone:</strong> {generatedBill.customerPhone}</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div><strong>Date:</strong> {new Date(generatedBill.createdAt).toLocaleString()}</div>
              <div><strong>Payment:</strong> {generatedBill.paymentMode}</div>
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
              {generatedBill.items.map((it, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "0.4rem" }}>{it.name}</td>
                  <td style={{ padding: "0.4rem" }}>₹{it.price}</td>
                  <td style={{ padding: "0.4rem" }}>{it.quantity}</td>
                  <td style={{ padding: "0.4rem" }}>{it.discountPercent}%</td>
                  <td style={{ padding: "0.4rem", textAlign: "right" }}>₹{it.lineTotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ textAlign: "right", borderTop: "1px solid #000", paddingTop: "0.5rem" }}>
            <div>Subtotal: ₹{generatedBill.subTotal.toFixed(2)}</div>
            <div>Discount ({generatedBill.overallDiscountPercent}%): -₹{generatedBill.discountAmount.toFixed(2)}</div>
            <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>
              Grand Total: ₹{generatedBill.grandTotal.toFixed(2)}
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

export default Billing;