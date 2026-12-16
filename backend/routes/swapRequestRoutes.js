const express = require("express");
const router = express.Router();

const {
  createSwapRequest,
  getSentRequests,
  updateSwapRequest,
  cancelSwapRequest
} = require("../controllers/swapRequestController");

const {
  getSwipeFeed,
  recordSwipe,
  getMyMatches,
  getMyInterests
} = require("../controllers/swipeController");

const protect = require("../middleware/authMiddleware");

// Swipe to Swap — keep these named routes before the dynamic /:id routes.
router.get("/swipe/feed", protect, getSwipeFeed);
router.post("/swipe", protect, recordSwipe);
router.get("/matches", protect, getMyMatches);
router.get("/swipe/interests", protect, getMyInterests);

// Existing swap-request functionality (unchanged).
router.post("/", protect, createSwapRequest);
router.get("/sent", protect, getSentRequests);
router.patch("/:id", protect, updateSwapRequest);
router.patch("/:id/cancel", protect, cancelSwapRequest);

module.exports = router;
