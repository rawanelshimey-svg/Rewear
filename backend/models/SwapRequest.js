
const mongoose = require("mongoose");

// ==========================================
// LOCATION CONFIRMATION
// ==========================================

const locationConfirmationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    destination: {
      type: String,
      required: true,
      trim: true
    },

    confirmedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: false
  }
);

// ==========================================
// SWAP REQUEST
// ==========================================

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

    // Agreed exchange destination
    exchangeDestination: {
      type: String,
      trim: true,
      default: ""
    },

    // Both participants must confirm
    locationConfirmations: {
      type: [locationConfirmationSchema],
      default: []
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
