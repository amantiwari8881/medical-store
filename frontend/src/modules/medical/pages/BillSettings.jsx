import { useEffect, useState } from "react";
import PageHeading from "../../../components/PageHeading";
import { getStoreSettings, updateStoreSettings } from "../services/billApi";

function BillSettings() {
  const [settings, setSettings] = useState({
    storeName: "MedERP Pharmacy",
    address: "",
    phone: "",
    email: "",
    gstin: "",
    drugLicense: "",
    footerNote: "Thank you! Get well soon.",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getStoreSettings()
      .then((res) => {
        if (res.data) setSettings(res.data);
      })
      .catch(() => setError("Store settings load nahi ho payi."))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const res = await updateStoreSettings(settings);
      setSettings(res.data.settings || settings);
      setMessage("Bill format settings successfully save ho gayi!");
    } catch (err) {
      setError(err.response?.data?.message || "Settings update karne mein problem aayi.");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.6rem 0.75rem",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    fontSize: "0.95rem",
    marginTop: "0.25rem",
    boxSizing: "border-box",
  };

  const labelStyle = {
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#334155",
  };

  if (loading) {
    return <p style={{ padding: "1.5rem", color: "#64748b" }}>Loading bill settings...</p>;
  }

  return (
    <div style={{ maxWidth: "1100px", margin: "1.25rem auto", padding: "0 1.25rem" }}>
      <PageHeading
        title="Bill Format & Header Settings"
        subtitle="Apne invoice par dikhne wali store details aur footer note customize karein"
      />

      {message && (
        <p style={{ color: "#15803d", background: "#dcfce7", padding: "0.65rem 1rem", borderRadius: "6px", fontWeight: 600, marginBottom: "1rem" }}>
          {message}
        </p>
      )}
      {error && (
        <p style={{ color: "#b91c1c", background: "#fee2e2", padding: "0.65rem 1rem", borderRadius: "6px", fontWeight: 600, marginBottom: "1rem" }}>
          {error}
        </p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        {/* LEFT: EDIT FORM */}
        <form
          onSubmit={handleSubmit}
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "1.5rem",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
            display: "flex",
            flexDirection: "column",
            gap: "0.9rem",
          }}
        >
          <h3 style={{ margin: "0 0 0.25rem 0", color: "#0b1a4b" }}>Store Details</h3>

          <div>
            <label style={labelStyle}>Store Name *</label>
            <input
              style={inputStyle}
              value={settings.storeName || ""}
              onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Address</label>
            <input
              style={inputStyle}
              placeholder="e.g., Main Market, Near City Hospital"
              value={settings.address || ""}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <label style={labelStyle}>Phone Number</label>
              <input
                style={inputStyle}
                placeholder="9876543210"
                value={settings.phone || ""}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Email (Optional)</label>
              <input
                style={inputStyle}
                type="email"
                placeholder="store@example.com"
                value={settings.email || ""}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <label style={labelStyle}>GSTIN</label>
              <input
                style={inputStyle}
                placeholder="e.g., 09ABCDE1234F1Z5"
                value={settings.gstin || ""}
                onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Drug License No.</label>
              <input
                style={inputStyle}
                placeholder="e.g., UP/LKO/2026/001"
                value={settings.drugLicense || ""}
                onChange={(e) => setSettings({ ...settings, drugLicense: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Invoice Footer Note</label>
            <input
              style={inputStyle}
              placeholder="Thank you! Get well soon."
              value={settings.footerNote || ""}
              onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              marginTop: "0.5rem",
              padding: "0.7rem 1.4rem",
              background: "#0b1a4b",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              fontWeight: 600,
              fontSize: "0.95rem",
              cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "Saving..." : "Save Bill Format"}
          </button>
        </form>

        {/* RIGHT: LIVE INVOICE PREVIEW */}
        <div
          style={{
            background: "#fff",
            border: "2px dashed #94a3b8",
            borderRadius: "12px",
            padding: "1.5rem",
          }}
        >
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "0.75rem" }}>
            Live Invoice Preview
          </div>

          <div style={{ textAlign: "center", borderBottom: "1px dashed #999", paddingBottom: "0.75rem", marginBottom: "1rem" }}>
            <h2 style={{ margin: 0, color: "#0f172a" }}>{settings.storeName || "Your Store Name"}</h2>
            {settings.address && <p style={{ margin: "0.2rem 0", fontSize: "0.9rem" }}>{settings.address}</p>}
            <p style={{ margin: "0.2rem 0", fontSize: "0.85rem", color: "#334155" }}>
              {settings.phone && `Phone: ${settings.phone}`}
              {settings.gstin && ` | GSTIN: ${settings.gstin}`}
              {settings.drugLicense && ` | DL: ${settings.drugLicense}`}
            </p>
            {settings.email && (
              <p style={{ margin: "0.15rem 0", fontSize: "0.82rem", color: "#475569" }}>{settings.email}</p>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "#475569", marginBottom: "0.75rem" }}>
            <div>
              <div><strong>Invoice:</strong> INV-2026-XXXX</div>
              <div><strong>Customer:</strong> Sample Customer</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div><strong>Date:</strong> {new Date().toLocaleDateString()}</div>
              <div><strong>Payment:</strong> Cash</div>
            </div>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem", marginBottom: "0.75rem" }}>
            <thead>
              <tr style={{ borderTop: "1px solid #000", borderBottom: "1px solid #000", textAlign: "left" }}>
                <th style={{ padding: "0.35rem" }}>Item</th>
                <th style={{ padding: "0.35rem" }}>Qty</th>
                <th style={{ padding: "0.35rem", textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: "0.35rem" }}>Paracetamol 500mg</td>
                <td style={{ padding: "0.35rem" }}>2</td>
                <td style={{ padding: "0.35rem", textAlign: "right" }}>₹40.00</td>
              </tr>
            </tbody>
          </table>

          <div style={{ textAlign: "right", fontWeight: 700, fontSize: "1rem", borderTop: "1px solid #000", paddingTop: "0.4rem" }}>
            Grand Total: ₹40.00
          </div>

          {settings.footerNote && (
            <p style={{ textAlign: "center", marginTop: "1rem", fontStyle: "italic", fontSize: "0.85rem", color: "#334155" }}>
              {settings.footerNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default BillSettings;