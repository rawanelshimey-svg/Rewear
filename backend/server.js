
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./db");

const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");
const clothingRoutes = require("./routes/clothingRoutes");

const wishlistRoutes = require("./routes/wishlistRoutes");
const collectionRoutes = require("./routes/collectionRoutes");
const preferenceRoutes = require("./routes/preferenceRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/clothing", clothingRoutes);

app.use("/api/wishlist", wishlistRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/preferences", preferenceRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Connect to database and start server
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 3000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
