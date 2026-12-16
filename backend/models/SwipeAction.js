const mongoose = require("mongoose");

const swipeActionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    clothing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clothing",
      required: true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    action: {
      type: String,
      enum: ["like", "pass"],
      required: true
    }
  },
  { timestamps: true }
);

// A user can make only one decision for a specific clothing item.
swipeActionSchema.index(
  { user: 1, clothing: 1 },
  { unique: true }
);

// Speeds up reciprocal-like detection.
swipeActionSchema.index({ user: 1, action: 1, clothing: 1 });

module.exports = mongoose.model("SwipeAction", swipeActionSchema);
