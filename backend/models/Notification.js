const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    type: {
      type: String,
      enum: [
        "swap_request",
        "swap_accepted",
        "swap_rejected",
        "destination_confirmation",
        "exchange_completed",
        "new_match",
        "piece_liked"
      ],
      required: true
    },

    clothing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clothing",
      default: null
    },

    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      default: null
    },

    swapRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SwapRequest",
      default: null
    },

    destination: {
      type: String,
      trim: true,
      default: ""
    },

    readAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.index({
  recipient: 1,
  readAt: 1,
  createdAt: -1
});

notificationSchema.index({ recipient: 1, actor: 1, clothing: 1, type: 1 }, { unique: true, partialFilterExpression: { type: "piece_liked" } });

module.exports = mongoose.model(
  "Notification",
  notificationSchema
);
