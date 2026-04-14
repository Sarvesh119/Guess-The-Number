require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const gameRoutes = require("./routes/game");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/game", gameRoutes);

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/guessthenumber";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    // Still start server even without DB (for demo purposes)
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT} (no DB)`));
  });
