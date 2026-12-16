
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { getCloset, setVisibility } = require("../controllers/closetController");

router.get("/closet", protect, getCloset);
router.patch("/:id/visibility", protect, setVisibility);

const {
  createClothing,
  getAllClothing,
  getMyWardrobe,
  searchClothing,
  updateClothing,
  translateClothingDescription,
  deleteClothing
} = require("../controllers/clothingController");

// Explore all available clothing
router.get("/", getAllClothing);

// Search and filter clothing
router.get("/search", searchClothing);

// Get my wardrobe (login required)
router.get("/my-wardrobe", protect, getMyWardrobe);

// Private offer: explicit endpoint, so older servers cannot accidentally publish it.
router.post("/private-offer", protect, (req, res) => {
  req.body = { ...req.body, privateOffer: true };
  return createClothing(req, res);
});

// Upload clothing (login required)
router.post("/", protect, createClothing);

// Translate and save a clothing description
router.post(
  "/:id/translate",
  protect,
  translateClothingDescription
);

// Edit clothing (owner only)
router.put("/:id", protect, updateClothing);

// Delete clothing (owner only)
router.delete("/:id", protect, deleteClothing);

module.exports = router;
