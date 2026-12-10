const express = require("express");
const protect = require("../middleware/authMiddleware");
const { getWishlist, addToWishlist, removeFromWishlist } = require("../controllers/wishlistController");
const router = express.Router();
router.use(protect);
router.get("/", getWishlist);
router.post("/", addToWishlist);
router.delete("/:id", removeFromWishlist);
// Express 5 forwards rejected async controller promises here.
router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === 11000) return res.status(409).json({ message: "Already exists. Refresh and try again." });
  console.error(error.message);
  res.status(500).json({ message: "Server error" });
});
module.exports = router;
