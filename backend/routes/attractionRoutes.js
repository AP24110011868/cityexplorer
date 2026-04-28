const express = require("express");
const {
  getAttractions,
  createAttraction,
  updateAttraction,
  deleteAttraction
} = require("../controllers/attractionController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { validateRequiredFields } = require("../middleware/validateMiddleware");

const router = express.Router();

router
  .route("/")
  .get(getAttractions)
  .post(
    authMiddleware,
    roleMiddleware("admin"),
    validateRequiredFields(["name", "description", "location", "cityId"]),
    createAttraction
  );

router
  .route("/:id")
  .put(
    authMiddleware,
    roleMiddleware("admin"),
    validateRequiredFields(["name", "description", "location"]),
    updateAttraction
  )
  .delete(authMiddleware, roleMiddleware("admin"), deleteAttraction);

module.exports = router;
