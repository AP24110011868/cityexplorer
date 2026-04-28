const Attraction = require("../models/Attraction");
const City = require("../models/City");

const getAttractions = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.cityId) {
      filter.cityId = req.query.cityId;
    }

    const attractions = await Attraction.find(filter)
      .populate("cityId", "name description")
      .sort({ createdAt: -1 });

    res.json(attractions);
  } catch (error) {
    next(error);
  }
};

const createAttraction = async (req, res, next) => {
  try {
    const {
      name,
      description,
      location,
      cityId,
      category,
      timings,
      ticketPrice,
      mapUrl,
      distanceKm
    } = req.body;

    const city = await City.findById(cityId);
    if (!city) {
      return res.status(404).json({ message: "City not found" });
    }

    const attraction = await Attraction.create({
      name,
      description,
      location,
      cityId,
      category,
      timings,
      ticketPrice,
      mapUrl,
      distanceKm
    });

    res.status(201).json(attraction);
  } catch (error) {
    next(error);
  }
};

const updateAttraction = async (req, res, next) => {
  try {
    const attraction = await Attraction.findById(req.params.id);

    if (!attraction) {
      return res.status(404).json({ message: "Attraction not found" });
    }

    if (req.body.cityId) {
      const city = await City.findById(req.body.cityId);
      if (!city) {
        return res.status(404).json({ message: "City not found" });
      }
      attraction.cityId = req.body.cityId;
    }

    attraction.name = req.body.name || attraction.name;
    attraction.description = req.body.description || attraction.description;
    attraction.location = req.body.location || attraction.location;
    attraction.category = req.body.category ?? attraction.category;
    attraction.timings = req.body.timings ?? attraction.timings;
    attraction.ticketPrice = req.body.ticketPrice ?? attraction.ticketPrice;
    attraction.mapUrl = req.body.mapUrl ?? attraction.mapUrl;
    attraction.distanceKm = req.body.distanceKm ?? attraction.distanceKm;

    const updatedAttraction = await attraction.save();
    res.json(updatedAttraction);
  } catch (error) {
    next(error);
  }
};

const deleteAttraction = async (req, res, next) => {
  try {
    const attraction = await Attraction.findById(req.params.id);

    if (!attraction) {
      return res.status(404).json({ message: "Attraction not found" });
    }

    await attraction.deleteOne();
    res.json({ message: "Attraction deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAttractions,
  createAttraction,
  updateAttraction,
  deleteAttraction
};
