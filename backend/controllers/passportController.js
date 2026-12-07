
const Passport = require("../models/Passport");


// ==========================================
// CREATE OR RETRIEVE PERSONAL PASSPORT
// ==========================================

async function getOrCreatePassport(userId) {

  let passport = await Passport.findOne({
    user: userId
  }).select("+photo");

  if (passport) {
    return passport;
  }

  try {

    passport = await Passport.create({
      user: userId,
      photo: null,
      stamps: []
    });

    return passport;

  } catch (error) {

    // Prevent duplicate passports when two
    // requests arrive at the same time.

    if (error.code === 11000) {

      return await Passport.findOne({
        user: userId
      }).select("+photo");

    }

    throw error;

  }

}


// ==========================================
// PREPARE PASSPORT RESPONSE
// ==========================================

function formatPassport(passport) {

  return {

    id: passport._id,

    user: passport.user,

    photo: passport.photo || null,

    stamps: passport.stamps,

    progress: passport.getProgress(),

    createdAt: passport.createdAt,

    updatedAt: passport.updatedAt

  };

}


// ==========================================
// VALIDATE PERSONAL PHOTOGRAPH
// ==========================================

function validatePhoto(photo) {

  if (typeof photo !== "string") {

    return "A valid photograph is required.";

  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  const maxBytes = 5 * 1024 * 1024;

  const maxEncodedLength =
    Math.ceil(maxBytes / 3) * 4 + 30;

  if (photo.length > maxEncodedLength) {

    return "The photograph must not exceed 5 MB.";

  }

  const separator = photo.indexOf(",");

  if (separator === -1) {

    return "Invalid photograph format.";

  }

  const header = photo.slice(0, separator);

  const encoded = photo.slice(separator + 1);

  const imageType = allowedTypes.find(
    (type) =>
      header === `data:${type};base64`
  );

  if (!imageType) {

    return "Only JPG, PNG and WEBP photographs are allowed.";

  }

  if (
    !encoded ||
    encoded.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)
  ) {

    return "Invalid photograph data.";

  }

  const imageBuffer = Buffer.from(
    encoded,
    "base64"
  );

  if (
    imageBuffer.toString("base64") !== encoded
  ) {

    return "Invalid photograph encoding.";

  }

  if (imageBuffer.length > maxBytes) {

    return "The photograph must not exceed 5 MB.";

  }


  // Check that the file header matches
  // the declared image format.

  let validImage = false;

  if (imageType === "image/jpeg") {

    validImage =
      imageBuffer.length >= 3 &&
      imageBuffer[0] === 0xff &&
      imageBuffer[1] === 0xd8 &&
      imageBuffer[2] === 0xff;

  } else if (imageType === "image/png") {

    validImage =
      imageBuffer.length >= 8 &&
      imageBuffer.subarray(0, 8).equals(
        Buffer.from([
          137, 80, 78, 71,
          13, 10, 26, 10
        ])
      );

  } else if (imageType === "image/webp") {

    validImage =
      imageBuffer.length >= 12 &&
      imageBuffer.toString("ascii", 0, 4)
        === "RIFF" &&
      imageBuffer.toString("ascii", 8, 12)
        === "WEBP";

  }

  if (!validImage) {

    return "The photograph does not match the selected file format.";

  }

  return null;

}


// ==========================================
// GET MY PERSONAL PASSPORT
// ==========================================

const getMyPassport = async (req, res) => {

  try {

    if (!req.userId) {

      return res.status(401).json({
        message: "Please log in first."
      });

    }

    const passport =
      await getOrCreatePassport(req.userId);

    return res.status(200).json(
      formatPassport(passport)
    );

  } catch (error) {

    console.error(
      "Get passport error:",
      error.name
    );

    return res.status(500).json({
      message: "Could not retrieve your passport."
    });

  }

};


// ==========================================
// SAVE OR UPDATE PASSPORT PHOTOGRAPH
// ==========================================

const updatePassportPhoto = async (req, res) => {

  try {

    if (!req.userId) {

      return res.status(401).json({
        message: "Please log in first."
      });

    }

    const { photo } = req.body || {};

    const validationError =
      validatePhoto(photo);

    if (validationError) {

      return res.status(400).json({
        message: validationError
      });

    }

    await getOrCreatePassport(req.userId);

    const passport =
      await Passport.findOneAndUpdate(

        {
          user: req.userId
        },

        {
          $set: {
            photo: photo
          }
        },

        {
          new: true,
          runValidators: true
        }

      ).select("+photo");

    if (!passport) {

      return res.status(404).json({
        message: "Passport not found."
      });

    }

    return res.status(200).json({

      message:
        "Your passport photograph has been saved.",

      passport: formatPassport(passport)

    });

  } catch (error) {

    console.error(
      "Update passport photograph error:",
      error.name
    );

    return res.status(500).json({
      message: "Could not save your photograph."
    });

  }

};


// ==========================================
// REMOVE PASSPORT PHOTOGRAPH
// ==========================================

const removePassportPhoto = async (req, res) => {

  try {

    if (!req.userId) {

      return res.status(401).json({
        message: "Please log in first."
      });

    }

    await getOrCreatePassport(req.userId);

    const passport =
      await Passport.findOneAndUpdate(

        {
          user: req.userId
        },

        {
          $set: {
            photo: null
          }
        },

        {
          new: true,
          runValidators: true
        }

      ).select("+photo");

    if (!passport) {

      return res.status(404).json({
        message: "Passport not found."
      });

    }

    return res.status(200).json({

      message:
        "Your passport photograph has been removed.",

      passport: formatPassport(passport)

    });

  } catch (error) {

    console.error(
      "Remove passport photograph error:",
      error.name
    );

    return res.status(500).json({
      message: "Could not remove your photograph."
    });

  }

};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================

module.exports = {

  getMyPassport,

  updatePassportPhoto,

  removePassportPhoto

};
