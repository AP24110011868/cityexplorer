const City = require("../models/City");

const getCities = async (req, res, next) => {
  try {
    const cities = await City.find().sort({ createdAt: -1 });
    res.json(cities);
  } catch (error) {
    next(error);
  }
};

const createCity = async (req, res, next) => {
  try {
    const city = await City.create({
      name: req.body.name,
      description: req.body.description,
      bestTimeToVisit: req.body.bestTimeToVisit || "",
      travelTips: req.body.travelTips || "",
      latitude: req.body.latitude ?? null,
      longitude: req.body.longitude ?? null,
      imageUrl: req.body.imageUrl || ""
    });

    res.status(201).json(city);
  } catch (error) {
    next(error);
  }
};

const updateCity = async (req, res, next) => {
  try {
    const city = await City.findById(req.params.id);

    if (!city) {
      return res.status(404).json({ message: "City not found" });
    }

    city.name = req.body.name || city.name;
    city.description = req.body.description || city.description;
    city.bestTimeToVisit = req.body.bestTimeToVisit ?? city.bestTimeToVisit;
    city.travelTips = req.body.travelTips ?? city.travelTips;
    city.latitude = req.body.latitude ?? city.latitude;
    city.longitude = req.body.longitude ?? city.longitude;
    city.imageUrl = req.body.imageUrl ?? city.imageUrl;

    const updatedCity = await city.save();
    res.json(updatedCity);
  } catch (error) {
    next(error);
  }
};

const deleteCity = async (req, res, next) => {
  try {
    const city = await City.findById(req.params.id);

    if (!city) {
      return res.status(404).json({ message: "City not found" });
    }

    await city.deleteOne();
    res.json({ message: "City deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCities,
  createCity,
  updateCity,
  deleteCity
};
