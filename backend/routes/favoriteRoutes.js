const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { validateRequiredFields } = require("../middleware/validateMiddleware");
const {
  getFavorites,
  addFavorite,
  deleteFavorite
} = require("../controllers/favoriteController");

const router = express.Router();

router.route("/").get(authMiddleware, getFavorites).post(
  authMiddleware,
  validateRequiredFields(["attractionId"]),
  addFavorite
);

router.delete("/:attractionId", authMiddleware, deleteFavorite);

module.exports = router;
