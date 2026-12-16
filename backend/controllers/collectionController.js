const mongoose = require("mongoose");
const Collection = require("../models/Collection");
const Wishlist = require("../models/Wishlist");

async function getCollections(req, res) {
  res.json(await Collection.find({ user: req.userId }).sort({ createdAt: -1 }));
}

// Validate the form and make sure every chosen item belongs to this user's wishlist.
async function collectionData(req) {
  const { name, description = "", items = [] } = req.body;
  if (typeof name !== "string" || !name.trim() || typeof description !== "string" ||
      !Array.isArray(items) || !items.every(id => mongoose.isObjectIdOrHexString(id))) {
    return null;
  }
  const uniqueItems = [...new Set(items)];
  const count = await Wishlist.countDocuments({ user: req.userId, clothing: { $in: uniqueItems } });
  if (count !== uniqueItems.length) return null;
  return { name: name.trim(), description: description.trim(), items: uniqueItems };
}

async function createCollection(req, res) {
  const data = await collectionData(req);
  if (!data) return res.status(400).json({ message: "Enter a name and choose items from your wishlist" });
  res.status(201).json(await Collection.create({ ...data, user: req.userId }));
}

async function updateCollection(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(400).json({ message: "Invalid collection ID" });
  const data = await collectionData(req);
  if (!data) return res.status(400).json({ message: "Enter a name and choose items from your wishlist" });
  const updated = await Collection.findOneAndUpdate(
    { _id: req.params.id, user: req.userId }, data, { new: true, runValidators: true }
  );
  if (!updated) return res.status(404).json({ message: "Collection not found" });
  res.json(updated);
}

async function deleteCollection(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(400).json({ message: "Invalid collection ID" });
  const deleted = await Collection.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!deleted) return res.status(404).json({ message: "Collection not found" });
  res.json({ message: "Collection deleted" });
}

module.exports = { getCollections, createCollection, updateCollection, deleteCollection };
