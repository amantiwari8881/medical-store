import { useState } from "react";
import PageHeading from "../../../components/PageHeading";
import {
    addMedicine,
    addBulkMedicines,
    uploadMedicinesExcel,
} from "../services/medicineApi";

const emptyRow = {
    name: "",
    salt: "",
    company: "",
    category: "General",
    price: "",
    stock: "",
    expiryDate: "",
    sideEffects: "",
    description: "",
};

function AddMedicine() {
    const [activeTab, setActiveTab] = useState("single"); // single | bulk | excel
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // 1. Single Add State
    const [singleData, setSingleData] = useState({ ...emptyRow });

    // 2. Bulk Add State
    const [bulkRows, setBulkRows] = useState([{ ...emptyRow }]);

    // 3. Excel Upload State
    const [file, setFile] = useState(null);

    const resetAlerts = () => {
        setMessage("");
        setError("");
    };

    // Handle Single Add Submit
    const handleSingleSubmit = async (e) => {
        e.preventDefault();
        resetAlerts();
        try {
            setLoading(true);
            await addMedicine({
                ...singleData,
                price: Number(singleData.price),
                stock: Number(singleData.stock || 0),
            });
            setMessage("Medicine successfully add ho gayi!");
            setSingleData({ ...emptyRow });
        } catch (err) {
            setError(err.response?.data?.message || "Medicine add karne mein error aaya.");
        } finally {
            setLoading(false);
        }
    };

    // Handle Bulk Row Change
    const handleBulkChange = (index, field, value) => {
        const updated = [...bulkRows];
        updated[index][field] = value;
        setBulkRows(updated);
    };

    const addBulkRow = () => {
        setBulkRows([...bulkRows, { ...emptyRow }]);
    };

    const removeBulkRow = (index) => {
        if (bulkRows.length === 1) return;
        setBulkRows(bulkRows.filter((_, i) => i !== index));
    };

    // Handle Bulk Submit
    const handleBulkSubmit = async (e) => {
        e.preventDefault();
        resetAlerts();
        try {
            setLoading(true);
            const formatted = bulkRows
                .filter((row) => row.name.trim() !== "" && row.price !== "")
                .map((row) => ({
                    ...row,
                    price: Number(row.price),
                    stock: Number(row.stock || 0),
                }));

            if (formatted.length === 0) {
                setError("Kam se kam 1 row mein Name aur Price zaroor bharein.");
                return;
            }

            const res = await addBulkMedicines(formatted);
            setMessage(res.data?.message || `${formatted.length} medicines add ho gayin!`);
            setBulkRows([{ ...emptyRow }]);
        } catch (err) {
            setError(err.response?.data?.message || "Bulk add fail ho gaya.");
        } finally {
            setLoading(false);
        }
    };

    // Handle Excel Submit
    const handleExcelSubmit = async (e) => {
        e.preventDefault();
        resetAlerts();
        if (!file) {
            setError("Pehle Excel (.xlsx) ya CSV file select karein.");
            return;
        }

        try {
            setLoading(true);
            const res = await uploadMedicinesExcel(file);
            let msg = res.data?.message || "File upload successful!";
            if (res.data?.skippedRows?.length > 0) {
                msg += ` (Skipped rows: ${res.data.skippedRows.join(", ")})`;
            }
            setMessage(msg);
            setFile(null);
            e.target.reset();
        } catch (err) {
            setError(err.response?.data?.message || "Excel upload fail ho gaya.");
        } finally {
            setLoading(false);
        }
    };

    // Download Sample CSV Template (Excel mein directly khul jati hai)
    const handleDownloadTemplate = () => {
        const headers = [
            "name",
            "salt",
            "company",
            "category",
            "price",
            "stock",
            "expiryDate",
            "sideEffects",
            "description",
        ];
        const sampleRow = [
            "Dolo 650",
            "Paracetamol 650mg",
            "Micro Labs",
            "Fever",
            "35",
            "100",
            "2027-08-31",
            "Nausea, rare allergic reaction",
            "Used for fever and mild pain relief",
        ];

        const csvContent =
            headers.join(",") +
            "\n" +
            sampleRow.map((val) => `"${val}"`).join(",");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "medicines-template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const inputStyle = {
        width: "100%",
        padding: "0.55rem 0.75rem",
        borderRadius: "6px",
        border: "1px solid var(--color-border)",
        fontSize: "0.9rem",
    };

    const tabBtnStyle = (tab) => ({
        padding: "0.6rem 1.1rem",
        borderRadius: "8px",
        border: "1px solid var(--color-primary)",
        backgroundColor: activeTab === tab ? "var(--color-primary)" : "#fff",
        color: activeTab === tab ? "#fff" : "var(--color-primary)",
        fontWeight: 600,
        cursor: "pointer",
    });

    return (
        <div className="container">
            <PageHeading
                title="Add Medicines"
                subtitle="Single medicine add karein, bulk mein kai add karein, ya Excel file upload karein"
            />

            {/* Tabs */}
            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
                <button
                    type="button"
                    style={tabBtnStyle("single")}
                    onClick={() => {
                        setActiveTab("single");
                        resetAlerts();
                    }}
                >
                    Single Add
                </button>
                <button
                    type="button"
                    style={tabBtnStyle("bulk")}
                    onClick={() => {
                        setActiveTab("bulk");
                        resetAlerts();
                    }}
                >
                    Bulk Add
                </button>
                <button
                    type="button"
                    style={tabBtnStyle("excel")}
                    onClick={() => {
                        setActiveTab("excel");
                        resetAlerts();
                    }}
                >
                    Excel / CSV Upload
                </button>
            </div>

            {/* Messages */}
            {message && (
                <div
                    style={{
                        padding: "0.75rem 1rem",
                        background: "#dcfce7",
                        color: "#166534",
                        borderRadius: "8px",
                        marginBottom: "1rem",
                    }}
                >
                    {message}
                </div>
            )}
            {error && (
                <div
                    style={{
                        padding: "0.75rem 1rem",
                        background: "#fef2f2",
                        color: "var(--color-danger)",
                        borderRadius: "8px",
                        marginBottom: "1rem",
                    }}
                >
                    {error}
                </div>
            )}

            {/* 1. SINGLE ADD FORM */}
            {activeTab === "single" && (
                <form
                    onSubmit={handleSingleSubmit}
                    style={{
                        background: "var(--color-card-bg)",
                        padding: "1.25rem",
                        borderRadius: "var(--radius-card)",
                        border: "1px solid var(--color-border)",
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "1rem",
                    }}
                >
                    <input
                        style={inputStyle}
                        placeholder="Medicine Name *"
                        value={singleData.name}
                        onChange={(e) => setSingleData({ ...singleData, name: e.target.value })}
                        required
                    />
                    <input
                        style={inputStyle}
                        placeholder="Salt / Composition"
                        value={singleData.salt}
                        onChange={(e) => setSingleData({ ...singleData, salt: e.target.value })}
                    />
                    <input
                        style={inputStyle}
                        placeholder="Company"
                        value={singleData.company}
                        onChange={(e) => setSingleData({ ...singleData, company: e.target.value })}
                    />
                    <input
                        style={inputStyle}
                        placeholder="Category (e.g. Fever, Antibiotic)"
                        value={singleData.category}
                        onChange={(e) => setSingleData({ ...singleData, category: e.target.value })}
                    />
                    <input
                        style={inputStyle}
                        type="number"
                        min="0"
                        placeholder="Price (₹) *"
                        value={singleData.price}
                        onChange={(e) => setSingleData({ ...singleData, price: e.target.value })}
                        required
                    />
                    <input
                        style={inputStyle}
                        type="number"
                        min="0"
                        placeholder="Stock Quantity"
                        value={singleData.stock}
                        onChange={(e) => setSingleData({ ...singleData, stock: e.target.value })}
                    />
                    <input
                        style={inputStyle}
                        type="date"
                        value={singleData.expiryDate}
                        onChange={(e) => setSingleData({ ...singleData, expiryDate: e.target.value })}
                    />
                    <input
                        style={inputStyle}
                        placeholder="Side Effects (e.g. Nausea, Headache)"
                        value={singleData.sideEffects}
                        onChange={(e) => setSingleData({ ...singleData, sideEffects: e.target.value })}
                    />
                    <textarea
                        style={{ ...inputStyle, gridColumn: "1 / -1", minHeight: "70px" }}
                        placeholder="Description"
                        value={singleData.description}
                        onChange={(e) => setSingleData({ ...singleData, description: e.target.value })}
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            gridColumn: "1 / -1",
                            padding: "0.75rem",
                            background: "var(--color-primary)",
                            color: "#fff",
                            border: "none",
                            borderRadius: "8px",
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        {loading ? "Saving..." : "Save Medicine"}
                    </button>
                </form>
            )}

            {/* 2. BULK ADD FORM */}
            {activeTab === "bulk" && (
                <form
                    onSubmit={handleBulkSubmit}
                    style={{
                        background: "var(--color-card-bg)",
                        padding: "1.25rem",
                        borderRadius: "var(--radius-card)",
                        border: "1px solid var(--color-border)",
                    }}
                >
                    {bulkRows.map((row, index) => (
                        <div
                            key={index}
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                                gap: "0.6rem",
                                marginBottom: "0.9rem",
                                paddingBottom: "0.9rem",
                                borderBottom: "1px solid var(--color-border)",
                            }}
                        >
                            <input
                                style={inputStyle}
                                placeholder="Name *"
                                value={row.name}
                                onChange={(e) => handleBulkChange(index, "name", e.target.value)}
                                required
                            />
                            <input
                                style={inputStyle}
                                placeholder="Salt"
                                value={row.salt}
                                onChange={(e) => handleBulkChange(index, "salt", e.target.value)}
                            />
                            <input
                                style={inputStyle}
                                placeholder="Company"
                                value={row.company}
                                onChange={(e) => handleBulkChange(index, "company", e.target.value)}
                            />
                            <input
                                style={inputStyle}
                                type="number"
                                min="0"
                                placeholder="Price *"
                                value={row.price}
                                onChange={(e) => handleBulkChange(index, "price", e.target.value)}
                                required
                            />
                            <input
                                style={inputStyle}
                                type="number"
                                min="0"
                                placeholder="Stock"
                                value={row.stock}
                                onChange={(e) => handleBulkChange(index, "stock", e.target.value)}
                            />
                            <input
                                style={inputStyle}
                                placeholder="Side Effects"
                                value={row.sideEffects}
                                onChange={(e) => handleBulkChange(index, "sideEffects", e.target.value)}
                            />
                            {bulkRows.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeBulkRow(index)}
                                    style={{
                                        background: "#fff",
                                        color: "var(--color-danger)",
                                        border: "1px solid var(--color-danger)",
                                        borderRadius: "6px",
                                        cursor: "pointer",
                                    }}
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    ))}

                    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                        <button
                            type="button"
                            onClick={addBulkRow}
                            style={{
                                padding: "0.65rem 1rem",
                                background: "#fff",
                                color: "var(--color-primary)",
                                border: "1px solid var(--color-primary)",
                                borderRadius: "8px",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >
                            + Add Another Row
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                padding: "0.65rem 1.5rem",
                                background: "var(--color-primary)",
                                color: "#fff",
                                border: "none",
                                borderRadius: "8px",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >
                            {loading ? "Saving..." : `Save All (${bulkRows.length})`}
                        </button>
                    </div>
                </form>
            )}

            {/* 3. EXCEL / CSV UPLOAD */}
            {activeTab === "excel" && (
                <form
                    onSubmit={handleExcelSubmit}
                    style={{
                        background: "var(--color-card-bg)",
                        padding: "1.5rem",
                        borderRadius: "var(--radius-card)",
                        border: "1px solid var(--color-border)",
                    }}
                >
                    <p style={{ marginBottom: "0.75rem", fontSize: "0.95rem" }}>
                        Excel (.xlsx) ya CSV (.csv) file upload karein. Columns ke naam:{" "}
                        <strong>
                            name, salt, company, category, price, stock, expiryDate, sideEffects, description
                        </strong>
                    </p>
                    <input
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={(e) => setFile(e.target.files[0])}
                        style={{ marginBottom: "1rem", display: "block" }}
                    />
                    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                padding: "0.7rem 1.5rem",
                                background: "var(--color-primary)",
                                color: "#fff",
                                border: "none",
                                borderRadius: "8px",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >
                            {loading ? "Uploading..." : "Upload Excel File"}
                        </button>
                        <button
                            type="button"
                            onClick={handleDownloadTemplate}
                            style={{
                                padding: "0.7rem 1.25rem",
                                background: "#fff",
                                color: "var(--color-primary)",
                                border: "1px solid var(--color-primary)",
                                borderRadius: "8px",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >
                            Download Sample Template (.csv)
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

export default AddMedicine;