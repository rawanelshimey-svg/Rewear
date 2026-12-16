require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./db");

// ==========================================
// IMPORT API ROUTES
// ==========================================

const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");
const clothingRoutes = require("./routes/clothingRoutes");
const swapRequestRoutes = require("./routes/swapRequestRoutes");

const exchangeRoutes = require("./routes/exchangeRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const passportRoutes = require("./routes/passportRoutes");

const wishlistRoutes = require("./routes/wishlistRoutes");
const collectionRoutes = require("./routes/collectionRoutes");
const preferenceRoutes = require("./routes/preferenceRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// Translation API
const translationRoutes = require("./routes/translationRoutes");

// ==========================================
// INITIALIZE EXPRESS
// ==========================================

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

// Passport photographs use Base64.
// Allow additional space for encoded images.

app.use(
  "/api/passport",
  express.json({ limit: "7mb" }),
  passportRoutes
);

// Standard JSON parser for other routes.

app.use(express.json());

// ==========================================
// REGISTER API ROUTES
// ==========================================

// Authentication and profile

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);

// Clothing

app.use("/api/clothing", clothingRoutes);
app.use("/api/swaps", swapRequestRoutes);

// Case 3 - Wishlist, Collections and Preferences

app.use("/api/wishlist", wishlistRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/preferences", preferenceRoutes);
app.use("/api/notifications", notificationRoutes);

// Translation API

app.use("/api/translate", translationRoutes);

// Case 5 - Exchanges, Reviews and Passport

app.use("/api/exchanges", exchangeRoutes);
app.use("/api/reviews", reviewRoutes);

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    message: "ReWear API is running"
  });
});

// ==========================================
// REQUEST ERROR HANDLING
// ==========================================

app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "The uploaded data exceeds the allowed size."
    });
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON request."
    });
  }

  next(error);
});

// ==========================================
// START SERVER
// ==========================================

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`ReWear server running on port ${PORT}`);
    });

  } catch (error) {
    console.error(
      "Failed to start ReWear server:",
      error.message
    );

    process.exit(1);
  }
};

startServer();