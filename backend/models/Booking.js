const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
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
    visitDate: {
      type: String,
      required: true,
      trim: true
    },
    travelers: {
      type: Number,
      default: 1,
      min: 1
    },
    notes: {
      type: String,
      default: "",
      trim: true
    },
    status: {
      type: String,
      default: "Planned",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Booking", bookingSchema);
