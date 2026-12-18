const mongoose = require("mongoose");

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: { type: String, required: true, default: "MedERP Pharmacy" },
    address: { type: String, default: "Main Market, Your City" },
    phone: { type: String, default: "9999999999" },
    email: { type: String, default: "" },
    gstin: { type: String, default: "" },
    drugLicense: { type: String, default: "" },
    footerNote: { type: String, default: "Thank you! Get well soon." },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StoreSettings", storeSettingsSchema);