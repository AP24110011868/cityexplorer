const Favorite = require("../models/Favorite");
const Attraction = require("../models/Attraction");

const getFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ userId: req.user._id })
      .populate({
        path: "attractionId",
        populate: { path: "cityId", select: "name" }
      })
      .sort({ createdAt: -1 });

    res.json(favorites);
  } catch (error) {
    next(error);
  }
};

const addFavorite = async (req, res, next) => {
  try {
    const { attractionId } = req.body;

    const attraction = await Attraction.findById(attractionId);
    if (!attraction) {
      return res.status(404).json({ message: "Attraction not found" });
    }

    const favorite = await Favorite.findOneAndUpdate(
      { userId: req.user._id, attractionId },
      { userId: req.user._id, attractionId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const populated = await favorite.populate({
      path: "attractionId",
      populate: { path: "cityId", select: "name" }
    });

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

const deleteFavorite = async (req, res, next) => {
  try {
    await Favorite.findOneAndDelete({
      userId: req.user._id,
      attractionId: req.params.attractionId
    });

    res.json({ message: "Favorite removed successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  deleteFavorite
};
