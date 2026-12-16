
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  translateText
} = require("../controllers/translationController");

// Only logged-in users can translate text.
router.post("/", protect, translateText);

module.exports = router;
