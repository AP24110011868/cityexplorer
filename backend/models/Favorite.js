const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
  {
    attractionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Attraction",
      required: true
    },
    userId: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

favoriteSchema.index({ attractionId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("Favorite", favoriteSchema);
