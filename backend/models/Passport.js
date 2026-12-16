
const mongoose = require("mongoose");


// ==========================================
// 27 EGYPTIAN GOVERNORATES
// ==========================================

const GOVERNORATES = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Dakahlia",
  "Red Sea",
  "Beheira",
  "Fayoum",
  "Gharbia",
  "Ismailia",
  "Menoufia",
  "Minya",
  "Qalyubia",
  "New Valley",
  "Suez",
  "Aswan",
  "Assiut",
  "Beni Suef",
  "Port Said",
  "Damietta",
  "Sharqia",
  "South Sinai",
  "Kafr El Sheikh",
  "Matrouh",
  "Luxor",
  "Qena",
  "North Sinai",
  "Sohag"
];


// ==========================================
// 8 SPECIAL DESTINATIONS
// ==========================================

const SPECIAL_DESTINATIONS = [
  "Hurghada",
  "Mansoura",
  "Siwa",
  "Dahab",
  "El Gouna",
  "Abu Simbel",
  "Sharm El Sheikh",
  "Ras El Bar"
];

const ALL_DESTINATIONS = [
  ...GOVERNORATES,
  ...SPECIAL_DESTINATIONS
];


// ==========================================
// INDIVIDUAL COLLECTED STAMP
// ==========================================

const collectedStampSchema = new mongoose.Schema(
  {

    destination: {
      type: String,
      required: true,
      enum: ALL_DESTINATIONS
    },

    exchange: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SwapRequest",
      required: true
    },

    unlockedAt: {
      type: Date,
      default: Date.now
    }

  },
  {
    _id: false
  }
);


// ==========================================
// PERSONAL FASHION PASSPORT
// ==========================================

const passportSchema = new mongoose.Schema(
  {

    // Each registered user has one passport.

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      immutable: true
    },


    // Optional personal photograph.

    photo: {
      type: String,
      default: null,
      maxlength: 7 * 1024 * 1024,
      select: false
    },


    // Permanently collected destination stamps.

    stamps: {
      type: [collectedStampSchema],
      default: [],

      validate: {

        validator: function (stamps) {

          const destinations = stamps.map(
            (stamp) => stamp.destination
          );

          return (
            new Set(destinations).size ===
            destinations.length
          );

        },

        message: "Duplicate destination stamps are not allowed."

      }
    }

  },
  {
    timestamps: true
  }
);


// ==========================================
// CALCULATE PASSPORT PROGRESS
// ==========================================

passportSchema.methods.getProgress = function () {

  const collected = new Set(
    this.stamps.map(
      (stamp) => stamp.destination
    )
  );

  const governorateCount = GOVERNORATES.filter(
    (destination) => collected.has(destination)
  ).length;

  const specialCount = SPECIAL_DESTINATIONS.filter(
    (destination) => collected.has(destination)
  ).length;

  return {

    collectedStamps:
      governorateCount + specialCount,

    totalStamps: 35,

    governorateCount,

    totalGovernorates: 27,

    specialCount,

    totalSpecialDestinations: 8,

    goldenPassportUnlocked:
      governorateCount === 27,

    percentage: Math.round(
      ((governorateCount + specialCount) / 35)
      * 100
    )

  };

};


// ==========================================
// EXPORT MODEL
// ==========================================

const Passport = mongoose.model(
  "Passport",
  passportSchema
);

Passport.GOVERNORATES = GOVERNORATES;
Passport.SPECIAL_DESTINATIONS = SPECIAL_DESTINATIONS;
Passport.ALL_DESTINATIONS = ALL_DESTINATIONS;

module.exports = Passport;
