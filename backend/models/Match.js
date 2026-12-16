const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    // userA is always the lexicographically smaller ObjectId.
    // This keeps one match record per pair of users.
    userA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    userB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    // itemA belongs to userA; itemB belongs to userB.
    itemA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clothing",
      required: true
    },
    itemB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clothing",
      required: true
    }
  },
  { timestamps: true }
);

matchSchema.index({ userA: 1, userB: 1 }, { unique: true });
matchSchema.index({ userA: 1, createdAt: -1 });
matchSchema.index({ userB: 1, createdAt: -1 });

module.exports = mongoose.model("Match", matchSchema);
