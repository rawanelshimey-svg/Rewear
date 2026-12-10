const mongoose = require("mongoose");

const swapRequestSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    offeredClothing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clothing",
      required: true
    },

    requestedClothing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clothing",
      required: true
    },

    message: {
      type: String,
      trim: true,
      default: ""
    },

    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "rejected",
        "cancelled",
        "completed"
      ],
      default: "pending",
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "SwapRequest",
  swapRequestSchema
);