const express = require("express");
const router = express.Router();
const Bill = require("../../models/medical/Bill");
const StoreSettings = require("../../models/medical/StoreSettings");
const Medicine = require("../../models/medical/Medicine");
const { protect, ownerOnly } = require("../../middleware/authMiddleware");

// 1. GET STORE SETTINGS (Bill header details)
router.get("/settings", protect, ownerOnly, async (req, res) => {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({});
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: "Failed to load settings", error: err.message });
  }
});

// 2. UPDATE STORE SETTINGS (Admin bill header edit karega)
router.put("/settings", protect, ownerOnly, async (req, res) => {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create(req.body);
    } else {
      settings = await StoreSettings.findByIdAndUpdate(settings._id, req.body, {
        new: true,
        runValidators: true,
      });
    }
    res.json({ message: "Bill settings updated!", settings });
  } catch (err) {
    res.status(400).json({ message: "Failed to update settings", error: err.message });
  }
});

// 3. GET ALL BILLS (History)
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const bills = await Bill.find().sort({ createdAt: -1 });
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch bills", error: err.message });
  }
});

// 4. CREATE BILL (Automatic stock deduction + Invoice number)
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const { customerName, customerPhone, items, overallDiscountPercent = 0, paymentMode = "Cash" } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Bill mein kam se kam 1 medicine add karein." });
    }

    const processedItems = [];
    let subTotal = 0;

    // Pehle stock check aur server-side price calculation
    for (const item of items) {
      const med = await Medicine.findById(item.medicineId);
      if (!med) {
        return res.status(404).json({ message: `Medicine nahi mili: ${item.name || item.medicineId}` });
      }
      const qty = Number(item.quantity);
      if (isNaN(qty) || qty < 1) {
        return res.status(400).json({ message: `${med.name} ki valid quantity dalein.` });
      }
      if (med.stock < qty) {
        return res.status(400).json({
          message: `${med.name} ka stock kam hai! Available: ${med.stock}, Manga gaya: ${qty}`,
        });
      }

      const itemDiscount = Number(item.discountPercent || 0);
      const gross = med.price * qty;
      const lineTotal = gross - (gross * itemDiscount) / 100;

      subTotal += lineTotal;
      processedItems.push({
        medicineId: med._id,
        name: med.name,
        price: med.price,
        quantity: qty,
        discountPercent: itemDiscount,
        lineTotal: Number(lineTotal.toFixed(2)),
      });
    }

    const discountPct = Number(overallDiscountPercent) || 0;
    const discountAmount = Number(((subTotal * discountPct) / 100).toFixed(2));
    const grandTotal = Number((subTotal - discountAmount).toFixed(2));

    // Unique Invoice Number (e.g., INV-2026-0001)
    const count = await Bill.countDocuments();
    const year = new Date().getFullYear();
    const invoiceNumber = `INV-${year}-${String(count + 1).padStart(4, "0")}`;

    // Bill save karein
    const bill = await Bill.create({
      invoiceNumber,
      customerName: customerName?.trim() || "Walk-in Customer",
      customerPhone: customerPhone?.trim() || "",
      items: processedItems,
      subTotal: Number(subTotal.toFixed(2)),
      overallDiscountPercent: discountPct,
      discountAmount,
      grandTotal,
      paymentMode,
      createdBy: req.user?._id,
    });

    // Inventory se stock automatically kam karein
    for (const item of processedItems) {
      await Medicine.findByIdAndUpdate(item.medicineId, {
        $inc: { stock: -item.quantity },
      });
    }

    res.status(201).json({
      message: `Bill ${invoiceNumber} generated! Stock updated.`,
      bill,
    });
  } catch (err) {
    res.status(500).json({ message: "Bill generation failed", error: err.message });
  }
});

module.exports = router;