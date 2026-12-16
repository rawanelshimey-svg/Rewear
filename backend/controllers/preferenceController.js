const Preference = require("../models/Preference");
const Clothing = require("../models/Clothing");

async function getPreferences(req, res) {
  const preferences = await Preference.findOne({ user: req.userId });
  res.json(preferences || { sizes: [], categories: [], styles: [] });
}

async function updatePreferences(req, res) {
  const { sizes, categories, styles } = req.body;
  const groups = [sizes, categories, styles];
  if (!groups.every(group => Array.isArray(group) && group.every(value => typeof value === "string"))) {
    return res.status(400).json({ message: "Preferences must be arrays of text values" });
  }
  const clean = group => [...new Set(group.map(value => value.trim()).filter(Boolean))];
  const preferences = await Preference.findOneAndUpdate(
    { user: req.userId },
    { sizes: clean(sizes), categories: clean(categories), styles: clean(styles) },
    { upsert: true, new: true, runValidators: true }
  );
  res.json(preferences);
}

async function getRecommendations(req, res) {
  const preferences = await Preference.findOne({ user: req.userId });
  if (!preferences || ![preferences.sizes, preferences.categories, preferences.styles].some(group => group.length)) {
    return res.json([]);
  }
  const clothes = await Clothing.find({ availability: true, privateOffer: { $ne: true }, owner: { $ne: req.userId } });
  // An empty preference group means any value is allowed; otherwise match one selected value.
  const matches = (group, value) => group.length === 0 ||
    group.some(choice => choice.toLowerCase() === value.toLowerCase());
  res.json(clothes.filter(item => matches(preferences.sizes, item.size) &&
    matches(preferences.categories, item.category) && matches(preferences.styles, item.style)));
}

module.exports = { getPreferences, updatePreferences, getRecommendations };
