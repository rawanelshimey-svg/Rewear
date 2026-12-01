
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createClothing,
  getAllClothing,
  getMyWardrobe,
  searchClothing,
  updateClothing,
  deleteClothing
} = require("../controllers/clothingController");

// Explore all available clothing
router.get("/", getAllClothing);

// Search and filter clothing
router.get("/search", searchClothing);

// Get my wardrobe (login required)
router.get("/my-wardrobe", protect, getMyWardrobe);

// Upload clothing (login required)
router.post("/", protect, createClothing);

// Edit clothing (owner only)
router.put("/:id", protect, updateClothing);

// Delete clothing (owner only)
router.delete("/:id", protect, deleteClothing);

module.exports = router;
