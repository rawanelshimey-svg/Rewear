const express = require("express");
const router = express.Router();

const {
  createSwapRequest,
  getSentRequests,
  updateSwapRequest,
  cancelSwapRequest
} = require("../controllers/swapRequestController");

const protect = require("../middleware/authMiddleware");

// Send a swap request
router.post("/", protect, createSwapRequest);

// View sent requests
router.get("/sent", protect, getSentRequests);

// Edit a pending request
router.patch("/:id", protect, updateSwapRequest);

// Cancel a pending request
router.patch("/:id/cancel", protect, cancelSwapRequest);

module.exports = router;