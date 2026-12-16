const mongoose = require("mongoose");

const preferenceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  sizes: [String],
  categories: [String],
  styles: [String]
}, { timestamps: true });

module.exports = mongoose.model("Preference", preferenceSchema);
