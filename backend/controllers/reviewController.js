
const Review = require("../models/Review");
const SwapRequest = require("../models/SwapRequest");

const createReview = async (req, res) => {
  try {
    const { swapId, rating, comment } = req.body;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5"
      });
    }

    const swap = await SwapRequest.findOne({
      _id: swapId,
      status: "completed",
      $or: [
        { requester: req.userId },
        { receiver: req.userId }
      ]
    });

    if (!swap) {
      return res.status(404).json({
        message: "Completed exchange not found"
      });
    }

    const reviewedUser =
      swap.requester.toString() === req.userId.toString()
        ? swap.receiver
        : swap.requester;

    const existingReview = await Review.findOne({
      swap: swapId,
      reviewer: req.userId
    });

    if (existingReview) {
      return res.status(400).json({
        message: "You have already reviewed this exchange"
      });
    }

    const review = await Review.create({
      swap: swapId,
      reviewer: req.userId,
      reviewedUser,
      rating,
      comment
    });

    res.status(201).json({
      message: "Review created successfully",
      review
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reviewed this exchange"
      });
    }

    res.status(500).json({
      message: "Failed to create review"
    });
  }
};

const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      reviewedUser: req.params.userId
    })
      .populate("reviewer", "name profilePicture")
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);

  } catch (error) {
    res.status(500).json({
      message: "Failed to get user reviews"
    });
  }
};

module.exports = {
  createReview,
  getUserReviews
};
