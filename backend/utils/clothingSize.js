const CLOTHING_CATEGORIES = [
  "Tops",
  "Bottoms",
  "Dresses",
  "Outerwear"
];

const CLOTHING_SIZES = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL"
];

const SHOE_SIZES = Array.from(
  { length: 12 },
  (_, index) => `EU ${index + 35}`
);

const ACCESSORY_SIZES = [
  "One Size",
  "Adjustable",
  "Custom",
  "Not Applicable"
];

function getAllowedSizes(category) {
  if (category === "Shoes") return SHOE_SIZES;
  if (category === "Accessories") return ACCESSORY_SIZES;
  if (CLOTHING_CATEGORIES.includes(category)) return CLOTHING_SIZES;
  return [];
}

function validateClothingSize(category, size) {
  if (typeof category !== "string" || !category.trim()) {
    return "Please select a valid category.";
  }

  if (typeof size !== "string" || !size.trim()) {
    return "Please select a size.";
  }

  const allowedSizes = getAllowedSizes(category);

  if (!allowedSizes.length) {
    return "Please select a valid clothing category.";
  }

  if (!allowedSizes.includes(size)) {
    if (category === "Shoes") {
      return "Please select a valid EU shoe size (EU 35–EU 46).";
    }

    if (category === "Accessories") {
      return "Please select a valid accessory size.";
    }

    return "Please select a valid clothing size (XS–XXL).";
  }

  return null;
}

module.exports = {
  CLOTHING_CATEGORIES,
  CLOTHING_SIZES,
  SHOE_SIZES,
  ACCESSORY_SIZES,
  getAllowedSizes,
  validateClothingSize
};
