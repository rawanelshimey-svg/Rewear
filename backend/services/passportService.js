
const mongoose = require("mongoose");

const Passport = require("../models/Passport");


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
// SPECIAL DESTINATIONS AND THEIR GOVERNORATES
// ==========================================

const SPECIAL_DESTINATIONS = {

  "Hurghada": "Red Sea",

  "Mansoura": "Dakahlia",

  "Siwa": "Matrouh",

  "Dahab": "South Sinai",

  "El Gouna": "Red Sea",

  "Abu Simbel": "Aswan",

  "Sharm El Sheikh": "South Sinai",

  "Ras El Bar": "Damietta"

};

const ALL_DESTINATIONS = [
  ...GOVERNORATES,
  ...Object.keys(SPECIAL_DESTINATIONS)
];


// ==========================================
// NORMALIZE DESTINATION NAME
// ==========================================

function normalizeDestination(destination) {

  if (typeof destination !== "string") {
    return null;
  }

  const normalized = destination
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();

  return ALL_DESTINATIONS.find(
    (name) =>
      name.toLowerCase() === normalized
  ) || null;

}


// ==========================================
// IDENTIFY WHICH STAMPS CAN BE AWARDED
// ==========================================

function getEligibleStamps(destination) {

  const normalized =
    normalizeDestination(destination);

  if (!normalized) {

    return [];

  }

  const governorate =
    SPECIAL_DESTINATIONS[normalized];

  // Special destinations unlock both
  // their city stamp and governorate stamp.

  if (governorate) {

    return [
      governorate,
      normalized
    ];

  }

  // Ordinary governorates unlock one stamp.

  return [normalized];

}


// ==========================================
// PREPARE THE USER'S PASSPORT
// ==========================================

async function ensurePassport(userId, session) {

  await Passport.updateOne(

    {
      user: userId
    },

    {
      $setOnInsert: {

        user: userId,

        stamps: []

      }
    },

    {
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: false,
      session
    }

  );

}


// ==========================================
// AWARD STAMPS AFTER A COMPLETED EXCHANGE
// ==========================================

async function awardExchangeStamps({

  userId,

  exchangeId,

  destination,

  session

}) {

  // This service must only be called inside
  // a verified exchange-completion transaction.

  if (
    !session ||
    !session.inTransaction()
  ) {

    throw new Error(
      "An active exchange transaction is required."
    );

  }


  // Validate database identifiers.

  if (
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(exchangeId)
  ) {

    throw new Error(
      "Invalid user or exchange identifier."
    );

  }


  // Identify eligible stamps.

  const eligibleStamps =
    getEligibleStamps(destination);

  if (eligibleStamps.length === 0) {

    throw new Error(
      "Invalid passport destination."
    );

  }


  // Create passport if it does not exist.

  await ensurePassport(
    userId,
    session
  );


  const newlyUnlockedStamps = [];

  const previouslyCollectedStamps = [];

  const unlockedAt = new Date();


  // Award each eligible stamp.
  // The database condition prevents duplicates.

  for (const stamp of eligibleStamps) {

    const result = await Passport.updateOne(

      {

        user: userId,

        "stamps.destination": {
          $ne: stamp
        }

      },

      {

        $push: {

          stamps: {

            destination: stamp,

            exchange: exchangeId,

            unlockedAt

          }

        }

      },

      {

        session,

        runValidators: true

      }

    );


    if (result.modifiedCount === 1) {

      newlyUnlockedStamps.push(stamp);

    } else {

      previouslyCollectedStamps.push(stamp);

    }

  }


  // Retrieve the updated passport.

  const passport = await Passport.findOne({

    user: userId

  }).session(session);


  if (!passport) {

    throw new Error(
      "Passport could not be retrieved."
    );

  }


  // Return the information needed by the frontend.

  return {

    destination:
      normalizeDestination(destination),

    newlyUnlockedStamps,

    previouslyCollectedStamps,

    progress: passport.getProgress(),

    stamps: passport.stamps

  };

}


// ==========================================
// EXPORT SERVICE FUNCTIONS
// ==========================================

module.exports = {

  normalizeDestination,

  getEligibleStamps,

  awardExchangeStamps

};
