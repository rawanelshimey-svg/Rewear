
const Clothing = require("../models/Clothing");

// Create clothing
const createClothing = async (req, res) => {
  try {
    const clothing = await Clothing.create({
      ...req.body,
      owner: req.userId
    });

    res.status(201).json(clothing);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all available clothing
const getAllClothing = async (req, res) => {
  try {
    const clothing = await Clothing.find({ availability: true })
      .populate("owner", "name");

    res.json(clothing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get my wardrobe
const getMyWardrobe = async (req, res) => {
  try {
    const clothing = await Clothing.find({ owner: req.userId });
    res.json(clothing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search and filter clothing
const searchClothing = async (req, res) => {
  try {
    const { category, size, condition, search } = req.query;

    const filter = { availability: true };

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
    res.status(500).json({ message: error.message });
  }
};

// Update clothing
const updateClothing = async (req, res) => {
  try {
    const clothing = await Clothing.findById(req.params.id);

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

    Object.assign(clothing, req.body);
    await clothing.save();

    res.json(clothing);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete clothing
const deleteClothing = async (req, res) => {
  try {
    const clothing = await Clothing.findById(req.params.id);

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

    await clothing.deleteOne();

    res.json({
      message: "Clothing deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createClothing,
  getAllClothing,
  getMyWardrobe,
  searchClothing,
  updateClothing,
  deleteClothing
};
