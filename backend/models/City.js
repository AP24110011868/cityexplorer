const mongoose = require("mongoose");

const citySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    country: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    bestTimeToVisit: {
      type: String,
      default: "",
      trim: true
    },
    latitude: {
      type: Number,
      default: null
    },
    longitude: {
      type: Number,
      default: null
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

const City = mongoose.model("City", citySchema);

module.exports = City;
