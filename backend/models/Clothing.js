
const mongoose = require("mongoose");

const clothingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Original text entered by the user
    description: {
      type: String,
      required: true,
      trim: true
    },

    // Original language
    descriptionLanguage: {
      type: String,
      enum: ["en", "ar"]
    },

    // Saved bilingual translations
    descriptionTranslations: {
      en: {
        type: String,
        trim: true,
        default: ""
      },
      ar: {
        type: String,
        trim: true,
        default: ""
      }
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

    // Private pieces are exchangeable by their owner but never publicly listed.
    privateOffer: { type: Boolean, default: false },

    // Records the latest completed ownership transfer (also guards legacy recovery).
    lastOwnershipTransfer: { type: mongoose.Schema.Types.ObjectId, ref: "SwapRequest", default: null },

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
