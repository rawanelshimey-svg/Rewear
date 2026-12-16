
const express = require("express");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// PROFILE PHOTOGRAPH VALIDATION
// ==========================================

const MAX_PHOTO_BYTES = 60 * 1024;

function isValidProfilePicture(value) {

  if (typeof value !== "string") {
    return false;
  }

  // Empty string removes the photograph.

  if (value === "") {
    return true;
  }

  // Support previously saved photograph URLs.

  if (
    value.startsWith("https://") ||
    value.startsWith("http://")
  ) {

    try {

      const url = new URL(value);

      return Boolean(url.hostname) &&
        value.length <= 2048;

    } catch {

      return false;

    }

  }

  // Validate new compressed JPEG photographs.

  const match = value.match(
    /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/
  );

  if (!match) {
    return false;
  }

  const image = Buffer.from(match[1], "base64");

  if (
    image.length < 4 ||
    image.length > MAX_PHOTO_BYTES
  ) {
    return false;
  }

  if (image.toString("base64") !== match[1]) {
    return false;
  }

  return (
    image[0] === 0xff &&
    image[1] === 0xd8 &&
    image[image.length - 2] === 0xff &&
    image[image.length - 1] === 0xd9
  );

}


// ==========================================
// GET PERSONAL PROFILE
// ==========================================

router.get("/", protect, async (req, res) => {

  try {

    const user = await User
      .findById(req.userId)
      .select("-password");

    if (!user) {

      return res.status(404).json({
        message: "User not found",
        code: "USER_NOT_FOUND"
      });

    }

    return res.status(200).json({
      user
    });

  } catch (error) {

    console.error("Profile error:", error.message);

    return res.status(500).json({
      message: "Server error",
      code: "SERVER_ERROR"
    });

  }

});


// ==========================================
// UPDATE PERSONAL PROFILE
// ==========================================

router.put("/", protect, async (req, res) => {

  try {

    const {
      name,
      bio,
      profilePicture
    } = req.body || {};

    const updates = {};


    // VALIDATE FULL NAME

    if (name !== undefined) {

      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 120
      ) {

        return res.status(400).json({
          message: "Please enter a valid full name.",
          code: "INVALID_NAME"
        });

      }

      updates.name = name.trim();

    }


    // VALIDATE BIOGRAPHY

    if (bio !== undefined) {

      if (
        typeof bio !== "string" ||
        bio.length > 1000
      ) {

        return res.status(400).json({
          message: "Biography must not exceed 1000 characters.",
          code: "INVALID_BIO"
        });

      }

      updates.bio = bio.trim();

    }


    // VALIDATE PHOTOGRAPH

    if (profilePicture !== undefined) {

      if (!isValidProfilePicture(profilePicture)) {

        return res.status(400).json({
          message: "Invalid profile photograph.",
          code: "INVALID_PHOTO"
        });

      }

      updates.profilePicture = profilePicture;

    }


    // PREVENT EMPTY UPDATES

    if (Object.keys(updates).length === 0) {

      return res.status(400).json({
        message: "No changes provided.",
        code: "NO_CHANGES"
      });

    }


    // SAVE CHANGES TO MONGODB

    const updatedUser = await User.findByIdAndUpdate(

      req.userId,

      {
        $set: updates
      },

      {
        new: true,
        runValidators: true
      }

    ).select("-password");


    if (!updatedUser) {

      return res.status(404).json({
        message: "User not found",
        code: "USER_NOT_FOUND"
      });

    }


    return res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser
    });


  } catch (error) {

    console.error(
      "Update profile error:",
      error.message
    );

    return res.status(500).json({
      message: "Server error",
      code: "SERVER_ERROR"
    });

  }

});

// Public member profile. Explicit field allowlists keep private records out of the response.
router.get("/public/:userId", async (req, res) => {
  const { userId } = req.params;
  if (!/^[a-f0-9]{24}$/i.test(userId)) {
    return res.status(400).json({ message: "Invalid member ID" });
  }
  try {
    const Clothing = require("../models/Clothing");
    const Review = require("../models/Review");
    const SwapRequest = require("../models/SwapRequest");
    const user = await User.findById(userId).select("_id name bio profilePicture").lean();
    if (!user) return res.status(404).json({ message: "Member not found" });
    const [listings, reviews, completedSwaps] = await Promise.all([
      Clothing.find({ owner: userId, availability: true, privateOffer: { $ne: true } })
        .select("_id description descriptionLanguage descriptionTranslations category size style condition image")
        .sort({ createdAt: -1 }).lean(),
      Review.find({ reviewedUser: userId })
        .select("_id reviewer rating comment createdAt")
        .populate("reviewer", "_id name profilePicture")
        .sort({ createdAt: -1 }).lean(),
      SwapRequest.countDocuments({ status: "completed", $or: [{ requester: userId }, { receiver: userId }] })
    ]);
    // Never return private wardrobes, email, password, swap IDs, or account settings.
    return res.json({ user, listings, reviews, completedSwaps });
  } catch (error) {
    console.error("Public profile error:", error.message);
    return res.status(500).json({ message: "Could not load member profile" });
  }
});

module.exports = router;
