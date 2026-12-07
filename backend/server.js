
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./db");


// ==========================================
// IMPORT API ROUTES
// ==========================================

const authRoutes = require("./routes/auth");

const profileRoutes = require("./routes/profile");

const clothingRoutes = require(
  "./routes/clothingRoutes"
);

const exchangeRoutes = require(
  "./routes/exchangeRoutes"
);

const reviewRoutes = require(
  "./routes/reviewRoutes"
);

const passportRoutes = require(
  "./routes/passportRoutes"
);


// ==========================================
// INITIALIZE EXPRESS
// ==========================================

const app = express();

const PORT = process.env.PORT || 3000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());


// ==========================================
// FASHION PASSPORT API
// ==========================================

// Passport photographs are encoded as Base64.
// Allow additional space for the encoded image.

app.use(
  "/api/passport",
  express.json({ limit: "7mb" }),
  passportRoutes
);


// Standard JSON parser for other API routes.

app.use(express.json());


// ==========================================
// REGISTER EXISTING API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);

app.use("/api/profile", profileRoutes);

app.use("/api/clothing", clothingRoutes);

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

      console.log(
        `ReWear server running on port ${PORT}`
      );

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
