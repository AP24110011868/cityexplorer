const mongoose = require("mongoose");

const photoSchema = new mongoose.Schema(
  {
    attractionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Attraction",
      required: true
    },
    userId: {
      type: String,
      required: true
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true
    },
    caption: {
      type: String,
      default: "",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Photo", photoSchema);
