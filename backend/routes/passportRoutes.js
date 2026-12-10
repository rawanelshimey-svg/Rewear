
const express = require("express");

const router = express.Router();

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const {
  getMyPassport,
  updatePassportPhoto,
  removePassportPhoto
} = require("../controllers/passportController");


// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

const protect =
  typeof authMiddleware === "function"
    ? authMiddleware
    : authMiddleware.protect;


// ==========================================
// GET PERSONAL PASSPORT
// ==========================================

router.get(
  "/me",
  protect,
  getMyPassport
);


// ==========================================
// SAVE OR UPDATE PASSPORT PHOTOGRAPH
// ==========================================

router.put(
  "/photo",
  protect,
  updatePassportPhoto
);


// ==========================================
// REMOVE PASSPORT PHOTOGRAPH
// ==========================================

router.delete(
  "/photo",
  protect,
  removePassportPhoto
);


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
