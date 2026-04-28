const Booking = require("../models/Booking");
const Attraction = require("../models/Attraction");

const getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate({
        path: "attractionId",
        populate: { path: "cityId", select: "name" }
      })
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const { attractionId, visitDate, tickets, notes, status } = req.body;

    const attraction = await Attraction.findById(attractionId);
    if (!attraction) {
      return res.status(404).json({ message: "Attraction not found" });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      attractionId,
      visitDate,
      tickets,
      notes,
      status
    });

    const populated = await booking.populate({
      path: "attractionId",
      populate: { path: "cityId", select: "name" }
    });

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

const updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    booking.visitDate = req.body.visitDate ?? booking.visitDate;
    booking.tickets = req.body.tickets ?? booking.tickets;
    booking.notes = req.body.notes ?? booking.notes;
    booking.status = req.body.status ?? booking.status;

    const updated = await booking.save();
    const populated = await updated.populate({
      path: "attractionId",
      populate: { path: "cityId", select: "name" }
    });

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

const deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({ message: "Booking deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBookings,
  createBooking,
  updateBooking,
  deleteBooking
};
