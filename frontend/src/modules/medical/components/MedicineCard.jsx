/**
 * Compact, balanced MedicineCard optimized for 4-column desktop grids.
 */
function MedicineCard({ medicine, expiryInfo, actions }) {
  const stock = Number(medicine.stock ?? 0);
  const isOutOfStock = stock === 0;
  const isLowStock = stock > 0 && stock <= 10;

  const formattedExpiry = medicine.expiryDate
    ? new Date(medicine.expiryDate).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      })
    : "—";

  const batchText = medicine.batchNumber || "—";
  const sideEffectsText = (medicine.sideEffects || "").trim();

  const badgeStyle = (bg, color) => ({
    display: "inline-block",
    padding: "0.18rem 0.5rem",
    borderRadius: "999px",
    fontSize: "0.68rem",
    fontWeight: 700,
    background: bg,
    color: color,
    whiteSpace: "nowrap",
  });

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        padding: "0.95rem",
        boxShadow: "0 2px 8px rgba(11, 26, 75, 0.04)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: "0.6rem",
        height: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Top Section */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "0.4rem",
            marginBottom: "0.35rem",
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: "0.98rem",
              color: "#0b1a4b",
              fontWeight: 700,
              lineHeight: 1.25,
            }}
          >
            {medicine.name}
            {medicine.strength && (
              <span style={{ fontWeight: 600, color: "#64748b", marginLeft: "0.3rem", fontSize: "0.8rem" }}>
                {medicine.strength}
              </span>
            )}
          </h3>

          {expiryInfo?.status === "expired" && (
            <span style={badgeStyle("#dc2626", "#fff")}>EXPIRED</span>
          )}
          {expiryInfo?.status === "soon" && (
            <span style={badgeStyle("#f59e0b", "#fff")}>{expiryInfo.daysLeft}d left</span>
          )}
        </div>

        {/* Form & Category Pills */}
        <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginBottom: "0.55rem" }}>
          {medicine.form && <span style={badgeStyle("#eff6ff", "#1e40af")}>{medicine.form}</span>}
          <span style={badgeStyle("#f1f5f9", "#475569")}>
            {medicine.category || "General"}
          </span>
        </div>

        {/* Salt & Company */}
        <div style={{ fontSize: "0.78rem", color: "#334155", lineHeight: 1.5 }}>
          <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            <strong style={{ color: "#0f172a" }}>Salt:</strong> {medicine.salt || "—"}
          </div>
          <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            <strong style={{ color: "#0f172a" }}>Company:</strong> {medicine.company || "—"}
          </div>
        </div>

        {/* Batch & Expiry Strip (always visible for uniform card height) */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.4rem",
            fontSize: "0.74rem",
            color: "#475569",
            marginTop: "0.55rem",
            padding: "0.35rem 0.55rem",
            background: "#f8fafc",
            borderRadius: "6px",
            border: "1px solid #e2e8f0",
          }}
        >
          <span>
            <strong>Batch:</strong> {batchText}
          </span>
          <span>
            <strong>Exp:</strong> {formattedExpiry}
          </span>
        </div>

        {/* Side Effects Strip (always visible, single-line ellipsis) */}
        <div
          title={sideEffectsText || "None reported"}
          style={{
            marginTop: "0.45rem",
            padding: "0.35rem 0.55rem",
            background: sideEffectsText ? "#fef2f2" : "#f8fafc",
            color: sideEffectsText ? "#b91c1c" : "#64748b",
            borderRadius: "6px",
            fontSize: "0.74rem",
            border: `1px solid ${sideEffectsText ? "#fecaca" : "#e2e8f0"}`,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          <strong>Side Effects:</strong> {sideEffectsText || "None"}
        </div>
      </div>

      {/* Bottom Section: Price, Stock & Actions */}
      <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "0.6rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: actions ? "0.6rem" : 0,
          }}
        >
          <span style={{ fontSize: "1.12rem", fontWeight: 800, color: "#0b1a4b" }}>
            ₹{Number(medicine.price || 0).toFixed(2)}
          </span>

          {isOutOfStock ? (
            <span style={badgeStyle("#fee2e2", "#b91c1c")}>Out of Stock</span>
          ) : isLowStock ? (
            <span style={badgeStyle("#fef3c7", "#b45309")}>Low: {stock} left</span>
          ) : (
            <span style={badgeStyle("#dcfce7", "#15803d")}>{stock} in stock</span>
          )}
        </div>

        {actions && <div>{actions}</div>}
      </div>
    </div>
  );
}

export default MedicineCard;