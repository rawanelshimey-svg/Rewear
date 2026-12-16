const SwapRequest = require("../models/SwapRequest");

const Clothing = require("../models/Clothing");
const { validateClothingSize } = require("../utils/clothingSize");

const {
  translateContent,
  detectLanguage
} = require("./translationController");

const SUPPORTED_LANGUAGES = ["en", "ar"];

// ==========================================
// PREPARE AND SAVE BILINGUAL DESCRIPTION
// ==========================================

async function prepareDescriptionTranslations(description, input = {}) {
  const original = String(description || "").trim();

  if (!original) {
    throw new Error("Description is required.");
  }

  const requestedLanguage = String(
    input.descriptionLanguage || ""
  ).toLowerCase();

  const sourceLanguage = SUPPORTED_LANGUAGES.includes(
    requestedLanguage
  )
    ? requestedLanguage
    : detectLanguage(original);

  const submitted = input.descriptionTranslations || {};

  const translations = {
    en:
      typeof input.descriptionEn === "string"
        ? input.descriptionEn.trim()
        : typeof submitted.en === "string"
          ? submitted.en.trim()
          : "",

    ar:
      typeof input.descriptionAr === "string"
        ? input.descriptionAr.trim()
        : typeof submitted.ar === "string"
          ? submitted.ar.trim()
          : ""
  };

  // Always preserve the original user-submitted text.
  translations[sourceLanguage] = original;

  const targetLanguage =
    sourceLanguage === "ar" ? "en" : "ar";

  // Translate only if the other language is missing.
  if (!translations[targetLanguage]) {
    try {
      const result = await translateContent(
        original,
        targetLanguage,
        sourceLanguage
      );

      translations[targetLanguage] =
        result.translatedText;

      console.log(
        `Clothing description translated: ${sourceLanguage} -> ${targetLanguage}`
      );

    } catch (error) {
      // Do not prevent clothing uploads if translation is unavailable.
      console.error(
        "Clothing translation failed:",
        error.message
      );
    }
  }

  return {
    descriptionLanguage: sourceLanguage,
    descriptionTranslations: translations
  };
}

// ==========================================
// CREATE CLOTHING
// ==========================================

const createClothing = async (req, res) => {
  try {
    const sizeError = validateClothingSize(
      req.body?.category,
      req.body?.size
    );

    if (sizeError) {
      return res.status(400).json({
        message: sizeError
      });
    }

    const description = String(
      req.body?.description || ""
    ).trim();

    if (!description) {
      return res.status(400).json({
        message: "Description is required."
      });
    }

    if (req.body.privateOffer === true) {
      if (description.length > 500 || typeof req.body.style !== "string" || !req.body.style.trim() || req.body.style.length > 100 || !["New", "Like New", "Good", "Fair"].includes(req.body.condition)) {
        return res.status(400).json({ message: "Please complete valid private piece details." });
      }
      if (typeof req.body.image !== "string" || req.body.image.length > 4096 || !/^(https?:\/\/|data:image\/svg\+xml,)/i.test(req.body.image)) {
        return res.status(400).json({ message: "Please provide a valid image." });
      }
    }

    const translationData =
      await prepareDescriptionTranslations(
        description,
        req.body
      );

    const clothing = await Clothing.create({
      description,
      ...translationData,
      category: req.body.category,
      size: req.body.size,
      style: req.body.style,
      condition: req.body.condition,
      image: req.body.image,
      owner: req.userId,
      privateOffer: req.body.privateOffer === true
    });

    return res.status(201).json(clothing);

  } catch (error) {
    console.error("Create clothing error:", error);

    return res.status(400).json({
      message: error.message
    });
  }
};

// ==========================================
// GET ALL AVAILABLE CLOTHING
// ==========================================

const getAllClothing = async (req, res) => {
  try {
    const clothing = await Clothing.find({
      // Include older listings where availability was not stored yet.
      availability: { $ne: false },
      privateOffer: { $ne: true },
      image: { $type: "string", $regex: /\S/ }
    }).populate("owner", "name");

    res.json(clothing);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ==========================================
// GET MY WARDROBE
// ==========================================

const getMyWardrobe = async (req, res) => {
  try {
    const clothing = await Clothing.find({
      owner: req.userId
    });

    res.json(clothing);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ==========================================
// SEARCH AND FILTER CLOTHING
// ==========================================

const searchClothing = async (req, res) => {
  try {
    const {
      category,
      size,
      condition,
      search
    } = req.query;

    const filter = {
      // Older listings without the availability field are available by default.
      availability: { $ne: false },
      privateOffer: { $ne: true },
      image: { $type: "string", $regex: /\S/ }
    };

    if (category) filter.category = category;
    if (size) filter.size = size;
    if (condition) filter.condition = condition;

    if (search) {
      filter.description = {
        $regex: search,
        $options: "i"
      };
    }

    const clothing = await Clothing.find(filter)
      .populate("owner", "name");

    res.json(clothing);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ==========================================
// UPDATE CLOTHING
// ==========================================

const updateClothing = async (req, res) => {
  try {
    const clothing = await Clothing.findById(
      req.params.id
    );

    if (!clothing) {
      return res.status(404).json({
        message: "Clothing not found"
      });
    }

    if (clothing.owner.toString() !== req.userId) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    if (await SwapRequest.exists({ status: "accepted", $or: [{ offeredClothing: clothing._id }, { requestedClothing: clothing._id }] })) {
      return res.status(409).json({ message: "This piece is part of an active exchange." });
    }

    clothing.$locals.originalAvailability = clothing.availability;
    const nextCategory =
      req.body?.category ?? clothing.category;

    const nextSize =
      req.body?.size ?? clothing.size;

    if (
      nextCategory !== clothing.category ||
      nextSize !== clothing.size
    ) {
      const sizeError = validateClothingSize(
        nextCategory,
        nextSize
      );

      if (sizeError) {
        return res.status(400).json({
          message: sizeError
        });
      }
    }

    // Only regenerate translations when the description changes.
    if (req.body?.description !== undefined) {
      const description = String(
        req.body.description
      ).trim();

      if (!description) {
        return res.status(400).json({
          message: "Description is required."
        });
      }

      const translationData =
        await prepareDescriptionTranslations(
          description,
          req.body
        );

      clothing.description = description;

      clothing.descriptionLanguage =
        translationData.descriptionLanguage;

      clothing.descriptionTranslations =
        translationData.descriptionTranslations;
    }

    // Prevent changes to a private piece while its offer is pending or accepted.
    if (clothing.privateOffer === true && await SwapRequest.exists({
      offeredClothing: clothing._id, status: { $in: ["pending", "accepted"] }
    })) return res.status(409).json({ message: "This piece is part of an active exchange." });
    if (clothing.privateOffer === true && clothing.availability === false && req.body?.availability === true) {
      return res.status(409).json({ message: "An exchanged private piece cannot be made available again." });
    }

    // Update permitted listing fields only.
    const allowedFields = [
      "category",
      "size",
      "style",
      "condition",
      "image",
      "availability"
    ];

    for (const field of allowedFields) {
      if (req.body?.[field] !== undefined) {
        clothing[field] = req.body[field];
      }
    }

    // Guard against an exchange accepting or transferring this piece while
    // description translation was being prepared.
    const changes = {};
    for (const field of [...allowedFields, "description", "descriptionLanguage", "descriptionTranslations"]) {
      if (clothing.isModified(field)) changes[field] = clothing.get(field);
    }
    const updated = await Clothing.findOneAndUpdate(
      { _id: clothing._id, owner: req.userId, availability: clothing.$locals.originalAvailability },
      { $set: changes },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(409).json({ message: "This piece changed during your request. Please refresh." });
    res.json(updated);

  } catch (error) {
    console.error("Update clothing error:", error);

    res.status(400).json({
      message: error.message
    });
  }
};

// ==========================================
// TRANSLATE EXISTING CLOTHING
// Save missing translations permanently.
// ==========================================

const translateClothingDescription = async (req, res) => {
  try {
    const targetLanguage = String(
      req.body?.targetLang || ""
    ).toLowerCase();

    if (!SUPPORTED_LANGUAGES.includes(targetLanguage)) {
      return res.status(400).json({
        message: "Only Arabic and English are supported."
      });
    }

    const clothing = await Clothing.findById(
      req.params.id
    );

    if (!clothing) {
      return res.status(404).json({
        message: "Clothing not found."
      });
    }

    if (clothing.privateOffer === true && String(clothing.owner) !== String(req.userId)) {
      const permitted = await SwapRequest.exists({ offeredClothing: clothing._id, receiver: req.userId });
      if (!permitted) return res.status(404).json({ message: "Clothing not found." });
    }

    const sourceLanguage =
      SUPPORTED_LANGUAGES.includes(
        clothing.descriptionLanguage
      )
        ? clothing.descriptionLanguage
        : detectLanguage(clothing.description);

    const translations = {
      en: clothing.descriptionTranslations?.en || "",
      ar: clothing.descriptionTranslations?.ar || ""
    };

    // Return an already saved translation without using the API.
    if (translations[targetLanguage]) {
      return res.json({
        translatedText: translations[targetLanguage],
        sourceLang: sourceLanguage,
        targetLang: targetLanguage,
        descriptionTranslations: translations
      });
    }

    let translatedText;

    if (sourceLanguage === targetLanguage) {
      translatedText = clothing.description;
    } else {
      const result = await translateContent(
        clothing.description,
        targetLanguage,
        sourceLanguage
      );

      translatedText = result.translatedText;
    }

    translations[sourceLanguage] = clothing.description;
    translations[targetLanguage] = translatedText;

    clothing.descriptionLanguage = sourceLanguage;
    clothing.descriptionTranslations = translations;

    await clothing.save();

    return res.json({
      translatedText,
      sourceLang: sourceLanguage,
      targetLang: targetLanguage,
      descriptionTranslations: translations
    });

  } catch (error) {
    console.error(
      "Clothing translation error:",
      error.message
    );

    return res.status(error.status || 502).json({
      message:
        error.message ||
        "Translation is temporarily unavailable."
    });
  }
};

// ==========================================
// DELETE CLOTHING
// ==========================================

const deleteClothing = async (req, res) => {
  try {
    const clothing = await Clothing.findById(
      req.params.id
    );

    if (!clothing) {
      return res.status(404).json({
        message: "Clothing not found"
      });
    }

    if (clothing.owner.toString() !== req.userId) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    if (await SwapRequest.exists({ status: "accepted", $or: [{ offeredClothing: clothing._id }, { requestedClothing: clothing._id }] })) {
      return res.status(409).json({ message: "This piece is part of an active exchange." });
    }
    if (clothing.privateOffer === true && await SwapRequest.exists({ offeredClothing: clothing._id })) {
      return res.status(409).json({ message: "This private piece is part of your exchange history and cannot be deleted." });
    }
    const deleted = await Clothing.deleteOne({ _id: clothing._id, owner: req.userId, availability: clothing.availability });
    if (deleted.deletedCount !== 1) return res.status(409).json({ message: "This piece changed during your request. Please refresh." });

    res.json({
      message: "Clothing deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  createClothing,
  getAllClothing,
  getMyWardrobe,
  searchClothing,
  updateClothing,
  translateClothingDescription,
  deleteClothing
};
