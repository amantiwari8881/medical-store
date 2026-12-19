const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
    },
    strength: {
      type: String,
      trim: true,
      default: "",
    },
    form: {
      type: String,
      trim: true,
      default: "Tablet",
    },
    salt: {
      type: String,
      trim: true,
      default: "",
    },
    company: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      trim: true,
      default: "General",
    },
    batchNumber: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
    stock: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: 0,
      default: 0,
    },
    expiryDate: {
      type: Date,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    sideEffects: {
      type: String,
      trim: true,
      default: "",
    },
    imageUrl: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true, // createdAt aur updatedAt apne aap add karega
  }
);

module.exports = mongoose.model("Medicine", medicineSchema);