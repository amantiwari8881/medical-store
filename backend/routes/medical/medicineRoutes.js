const express = require("express");
const router = express.Router();
const multer = require("multer");
const xlsx = require("xlsx");


const Medicine = require("../../models/medical/Medicine");
const { protect, ownerOnly } = require("../../middleware/authMiddleware");

// Multer setup: file ko server par save karne ke bajaye memory (RAM) mein rakhega
const storage = multer.memoryStorage();
const upload = multer({ storage });

// 1. GET ALL MEDICINES (with optional search by name or salt)
router.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { salt: { $regex: search, $options: "i" } },
          { company: { $regex: search, $options: "i" } },
        ],
      };
    }

    const medicines = await Medicine.find(query).sort({ createdAt: -1 });
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 2. SINGLE ADD (Ek medicine add karna)
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json({ message: "Medicine added successfully!", medicine });
  } catch (err) {
    res.status(400).json({ message: "Failed to add medicine", error: err.message });
  }
});

// 3. BULK ADD (Ek sath kai medicines add karna)
router.post("/bulk", protect, ownerOnly, async (req, res) => {
  try {
    const medicinesArray = req.body; // Expecting an array of medicine objects

    if (!Array.isArray(medicinesArray) || medicinesArray.length === 0) {
      return res.status(400).json({ message: "Please provide an array of medicines." });
    }

    const saved = await Medicine.insertMany(medicinesArray, { ordered: false });
    res.status(201).json({
      message: `${saved.length} medicines added successfully!`,
      medicines: saved,
    });
  } catch (err) {
    res.status(400).json({ message: "Bulk insert failed", error: err.message });
  }
});

// 4. EXCEL / CSV UPLOAD (Excel file se saari medicines add karna)
router.post("/upload-excel", protect, ownerOnly, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload an Excel or CSV file." });
    }

    // Excel buffer read karna
    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(sheet);

    if (rows.length === 0) {
      return res.status(400).json({ message: "Uploaded file is empty." });
    }

    const validMedicines = [];
    const skippedRows = [];

    rows.forEach((row, index) => {
      const name = row.name || row.Name;
      const price = Number(row.price || row.Price);

      if (!name || isNaN(price)) {
        skippedRows.push(index + 2); // +2 kyunki Excel row 1 header hoti hai
        return;
      }

      validMedicines.push({
        name: String(name).trim(),
        salt: String(row.salt || row.Salt || "").trim(),
        company: String(row.company || row.Company || "").trim(),
        category: String(row.category || row.Category || "General").trim(),
        price: price,
        stock: Number(row.stock || row.Stock || 0),
        expiryDate: row.expiryDate || row.ExpiryDate ? new Date(row.expiryDate || row.ExpiryDate) : undefined,
        description: String(row.description || row.Description || "").trim(),
        sideEffects: String(row.sideEffects || row.SideEffects || "").trim(),
        imageUrl: String(row.imageUrl || row.ImageUrl || "").trim(),
      });
    });

    if (validMedicines.length === 0) {
      return res.status(400).json({
        message: "No valid medicines found. Make sure columns include 'name' and 'price'.",
      });
    }

    const saved = await Medicine.insertMany(validMedicines, { ordered: false });

    res.status(201).json({
      message: `${saved.length} medicines added successfully!`,
      skippedRows: skippedRows.length > 0 ? skippedRows : undefined,
    });
  } catch (err) {
    res.status(500).json({ message: "Excel upload failed", error: err.message });
  }
});

// 5. UPDATE MEDICINE (Edit)
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const updated = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    res.json({ message: "Medicine updated successfully!", medicine: updated });
  } catch (err) {
    res.status(400).json({ message: "Update failed", error: err.message });
  }
});

// 6. DELETE MEDICINE
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const deleted = await Medicine.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    res.json({ message: "Medicine deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed", error: err.message });
  }
});

module.exports = router;