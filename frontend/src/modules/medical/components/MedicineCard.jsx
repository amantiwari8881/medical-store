function MedicineCard({ medicine, actions }) {
  return (
    <div className="medicine-card">
      <h3>{medicine.name}</h3>
      {medicine.salt && <p className="medicine-meta">Salt: {medicine.salt}</p>}
      {medicine.company && <p className="medicine-meta">Company: {medicine.company}</p>}
      <p className="medicine-price">₹{medicine.price}</p>
      <p className="medicine-meta">
        Category: {medicine.category || "General"} | Stock: {medicine.stock ?? 0}
      </p>
      {medicine.sideEffects && (
        <p className="medicine-side-effects">
          Side Effects: {medicine.sideEffects}
        </p>
      )}
      {actions && <div style={{ marginTop: "0.5rem" }}>{actions}</div>}
    </div>
  );
}

export default MedicineCard;