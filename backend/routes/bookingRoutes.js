const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { validateRequiredFields } = require("../middleware/validateMiddleware");
const {
  getBookings,
  createBooking,
  updateBooking,
  deleteBooking
} = require("../controllers/bookingController");

const router = express.Router();

router
  .route("/")
  .get(authMiddleware, getBookings)
  .post(
    authMiddleware,
    validateRequiredFields(["attractionId", "visitDate"]),
    createBooking
  );

router
  .route("/:id")
  .put(authMiddleware, updateBooking)
  .delete(authMiddleware, deleteBooking);

module.exports = router;
