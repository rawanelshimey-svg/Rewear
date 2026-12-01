
const mongoose = require("mongoose");

const clothingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true
    },

    size: {
      type: String,
      required: true
    },

    style: {
      type: String,
      required: true
    },

    condition: {
      type: String,
      required: true
    },

    image: {
      type: String,
      required: true
    },

    availability: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Clothing", clothingSchema);
