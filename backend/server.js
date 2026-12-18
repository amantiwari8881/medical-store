const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const medicineRoutes = require("./routes/medical/medicineRoutes");
const authRoutes = require("./routes/authRoutes");
const billRoutes = require("./routes/medical/billRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/medicines", medicineRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/bills", billRoutes);

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Atlas connected successfully!");
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err.message);
  });

// Test Route
app.get("/", (req, res) => {
  res.send("Medical Store Backend chal raha hai!");
});

// Server Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});