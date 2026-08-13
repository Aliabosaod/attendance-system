const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const attendanceRoutes = require("./routes/attendance");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/attendance", attendanceRoutes);

// الاتصال بقاعدة البيانات وتشييد السيرفر
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => console.error("Database connection error:", err));
