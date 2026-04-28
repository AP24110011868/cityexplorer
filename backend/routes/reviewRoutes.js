const express = require("express");
const { getReviews, addReview } = require("../controllers/reviewController");
const authMiddleware = require("../middleware/authMiddleware");
const { validateReviewInput } = require("../middleware/validateMiddleware");

const router = express.Router();

router.route("/").get(getReviews).post(authMiddleware, validateReviewInput, addReview);

module.exports = router;
