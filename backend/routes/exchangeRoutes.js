const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getIncomingRequests,
  acceptSwapRequest,
  rejectSwapRequest,
  completeExchange,
  getExchangeHistory,
  getActiveExchanges
} = require("../controllers/exchangeController");

router.get("/received", protect, getIncomingRequests);

router.get("/active", protect, getActiveExchanges);

router.get("/history", protect, getExchangeHistory);

router.patch("/:id/accept", protect, acceptSwapRequest);

router.patch("/:id/reject", protect, rejectSwapRequest);

router.patch("/:id/complete", protect, completeExchange);

module.exports = router;