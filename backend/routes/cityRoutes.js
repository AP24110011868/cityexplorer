const express = require("express");
const {
  getCities,
  createCity,
  updateCity,
  deleteCity
} = require("../controllers/cityController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { validateRequiredFields } = require("../middleware/validateMiddleware");

const router = express.Router();

router
  .route("/")
  .get(getCities)
  .post(
    authMiddleware,
    roleMiddleware("admin"),
    validateRequiredFields(["name", "description"]),
    createCity
  );

router
  .route("/:id")
  .put(
    authMiddleware,
    roleMiddleware("admin"),
    validateRequiredFields(["name", "description"]),
    updateCity
  )
  .delete(authMiddleware, roleMiddleware("admin"), deleteCity);

module.exports = router;
