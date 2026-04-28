const Review = require("../models/Review");
const Attraction = require("../models/Attraction");

const getReviews = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.attractionId) {
      filter.attractionId = req.query.attractionId;
    }

    const reviews = await Review.find(filter)
      .populate("userId", "name email")
      .populate("attractionId", "name")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

const addReview = async (req, res, next) => {
  try {
    const { attractionId, rating, comment } = req.body;

    const attraction = await Attraction.findById(attractionId);
    if (!attraction) {
      return res.status(404).json({ message: "Attraction not found" });
    }

    const review = await Review.create({
      userId: req.user._id,
      attractionId,
      rating,
      comment
    });

    const populatedReview = await review.populate([
      { path: "userId", select: "name email" },
      { path: "attractionId", select: "name" }
    ]);

    res.status(201).json(populatedReview);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReviews,
  addReview
};
