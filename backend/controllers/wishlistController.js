const mongoose = require("mongoose");
const Wishlist = require("../models/Wishlist");
const Clothing = require("../models/Clothing");
const Collection = require("../models/Collection");

async function getWishlist(req, res) {
  const items = await Wishlist.find({ user: req.userId })
    .populate("clothing").sort({ createdAt: -1 });
  res.json(items.filter(entry => entry.clothing && entry.clothing.privateOffer !== true && String(entry.clothing.owner) !== String(req.userId)));
}

async function addToWishlist(req, res) {
  const { clothing } = req.body;
  if (!mongoose.isObjectIdOrHexString(clothing)) {
    return res.status(400).json({ message: "Invalid clothing ID" });
  }
  const item = await Clothing.findById(clothing);
  if (!item || item.privateOffer === true) return res.status(404).json({ message: "Clothing not found" });
  if (!item.availability) return res.status(400).json({ message: "Clothing is unavailable" });
  if (item.owner.toString() === req.userId) {
    return res.status(400).json({ message: "You cannot save your own clothing" });
  }
  // Upsert means create if no matching document exists.
  const saved = await Wishlist.findOneAndUpdate(
    { user: req.userId, clothing },
    { $setOnInsert: { user: req.userId, clothing } },
    { upsert: true, new: true, runValidators: true }
  );
  res.status(200).json(await saved.populate("clothing"));
}

async function removeFromWishlist(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid wishlist ID" });
  }
  // The ID and authenticated user must both match.
  const saved = await Wishlist.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!saved) return res.status(404).json({ message: "Wishlist item not found" });
  await Collection.updateMany({ user: req.userId }, { $pull: { items: saved.clothing } });
  res.json({ message: "Removed from wishlist and collections" });
}

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
