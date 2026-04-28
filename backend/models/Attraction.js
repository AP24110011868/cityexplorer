const mongoose = require("mongoose");

const attractionSchema = new mongoose.Schema(
  {
    cityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "City",
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    category: {
      type: String,
      default: "",
      trim: true
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    timings: {
      type: String,
      default: "",
      trim: true
    },
    ticketPrice: {
      type: String,
      default: "",
      trim: true
    },
    mapUrl: {
      type: String,
      default: "",
      trim: true
    },
    distanceKm: {
      type: Number,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Attraction", attractionSchema);
