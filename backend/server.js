const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 8000;
const HOST = "127.0.0.1";
const DB_DIR = path.join(__dirname, ".dist");
const DB_PATH = path.join(DB_DIR, "demo-db.json");
const JWT_SECRET = "secretkey";

const initialDb = {
  users: [],
  cities: [],
  attractions: [],
  reviews: [],
  photos: [],
  favorites: [],
  bookings: []
};

app.use(cors());
app.use(express.json());

async function ensureDb() {
  await fs.mkdir(DB_DIR, { recursive: true });

  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(initialDb, null, 2));
  }
}

async function readDb() {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(raw);
}

async function writeDb(db) {
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
}

function nowIso() {
  return new Date().toISOString();
}

function createRecord(fields) {
  const timestamp = nowIso();

  return {
    _id: crypto.randomUUID(),
    createdAt: timestamp,
    updatedAt: timestamp,
    ...fields
  };
}

function touchRecord(record, fields) {
  return {
    ...record,
    ...fields,
    updatedAt: nowIso()
  };
}

function auth(req, res, next) {
  const token = req.header("Authorization");

  if (!token) {
    return res.status(401).send("Access denied ❌");
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(400).send("Invalid token ❌");
  }
}

function getOwnedCity(db, cityId, userId) {
  return db.cities.find((city) => city._id === cityId && city.userId === userId);
}

function getOwnedAttraction(db, attractionId, userId) {
  return db.attractions.find(
    (attraction) => attraction._id === attractionId && attraction.userId === userId
  );
}

app.get("/", (req, res) => {
  res.send("CityExplorer backend running 🚀");
});

app.get("/test", (req, res) => {
  res.send("TEST WORKING ✅");
});

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const db = await readDb();

    if (db.users.some((user) => user.email === normalizedEmail)) {
      return res.status(400).send("User already exists ❌");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = createRecord({
      name,
      email: normalizedEmail,
      password: hashedPassword
    });

    db.users.push(user);
    await writeDb(db);

    res.send("User registered successfully ✅");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error registering user ❌");
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const db = await readDb();
    const user = db.users.find((entry) => entry.email === normalizedEmail);

    if (!user) {
      return res.status(400).send("User not found ❌");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).send("Invalid password ❌");
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
    res.send({ message: "Login successful ✅", token });
  } catch (error) {
    console.log(error);
    res.status(500).send("Error logging in ❌");
  }
});

app.get("/profile", auth, async (req, res) => {
  try {
    const db = await readDb();
    const user = db.users.find((entry) => entry._id === req.user.id);

    if (!user) {
      return res.status(404).send("User not found ❌");
    }

    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching profile ❌");
  }
});

app.get("/dashboard", auth, async (req, res) => {
  try {
    const db = await readDb();
    const userId = req.user.id;

    res.json({
      citiesCount: db.cities.filter((item) => item.userId === userId).length,
      attractionsCount: db.attractions.filter((item) => item.userId === userId).length,
      reviewsCount: db.reviews.filter((item) => item.userId === userId).length,
      favoritesCount: db.favorites.filter((item) => item.userId === userId).length,
      bookingsCount: db.bookings.filter((item) => item.userId === userId).length
    });
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching dashboard ❌");
  }
});

app.get("/my-cities", auth, async (req, res) => {
  try {
    const db = await readDb();
    const cities = db.cities
      .filter((city) => city.userId === req.user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json(cities);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching cities ❌");
  }
});

app.post("/add-city", auth, async (req, res) => {
  try {
    const db = await readDb();
    const city = createRecord({
      name: req.body.name,
      country: req.body.country,
      description: req.body.description || "",
      bestTimeToVisit: req.body.bestTimeToVisit || "",
      latitude: req.body.latitude === "" ? null : req.body.latitude ?? null,
      longitude: req.body.longitude === "" ? null : req.body.longitude ?? null,
      userId: req.user.id
    });

    db.cities.push(city);
    await writeDb(db);
    res.status(201).json(city);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error adding city ❌");
  }
});

app.put("/update-city/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    const index = db.cities.findIndex(
      (city) => city._id === req.params.id && city.userId === req.user.id
    );

    if (index === -1) {
      return res.status(404).send("City not found ❌");
    }

    db.cities[index] = touchRecord(db.cities[index], {
      name: req.body.name,
      country: req.body.country,
      description: req.body.description || "",
      bestTimeToVisit: req.body.bestTimeToVisit || "",
      latitude: req.body.latitude === "" ? null : req.body.latitude ?? null,
      longitude: req.body.longitude === "" ? null : req.body.longitude ?? null
    });

    await writeDb(db);
    res.json(db.cities[index]);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error updating city ❌");
  }
});

app.delete("/delete-city/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    const city = getOwnedCity(db, req.params.id, req.user.id);

    if (!city) {
      return res.status(404).send("City not found ❌");
    }

    const attractionIds = db.attractions
      .filter((item) => item.cityId === req.params.id && item.userId === req.user.id)
      .map((item) => item._id);

    db.cities = db.cities.filter((item) => item._id !== req.params.id);
    db.attractions = db.attractions.filter((item) => item.cityId !== req.params.id);
    db.reviews = db.reviews.filter((item) => !attractionIds.includes(item.attractionId));
    db.photos = db.photos.filter((item) => !attractionIds.includes(item.attractionId));
    db.favorites = db.favorites.filter((item) => !attractionIds.includes(item.attractionId));
    db.bookings = db.bookings.filter((item) => !attractionIds.includes(item.attractionId));

    await writeDb(db);
    res.send("City deleted successfully 🗑️");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error deleting city ❌");
  }
});

app.get("/cities/:cityId/attractions", auth, async (req, res) => {
  try {
    const db = await readDb();
    const city = getOwnedCity(db, req.params.cityId, req.user.id);

    if (!city) {
      return res.status(404).send("City not found ❌");
    }

    const attractions = db.attractions
      .filter((item) => item.cityId === req.params.cityId && item.userId === req.user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json(attractions);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching attractions ❌");
  }
});

app.post("/cities/:cityId/attractions", auth, async (req, res) => {
  try {
    const db = await readDb();
    const city = getOwnedCity(db, req.params.cityId, req.user.id);

    if (!city) {
      return res.status(404).send("City not found ❌");
    }

    const attraction = createRecord({
      cityId: req.params.cityId,
      userId: req.user.id,
      name: req.body.name,
      description: req.body.description || "",
      category: req.body.category || "",
      location: req.body.location || "",
      timings: req.body.timings || "",
      ticketPrice: req.body.ticketPrice || "",
      mapUrl: req.body.mapUrl || ""
    });

    db.attractions.push(attraction);
    await writeDb(db);
    res.status(201).json(attraction);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error adding attraction ❌");
  }
});

app.put("/attractions/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    const index = db.attractions.findIndex(
      (item) => item._id === req.params.id && item.userId === req.user.id
    );

    if (index === -1) {
      return res.status(404).send("Attraction not found ❌");
    }

    db.attractions[index] = touchRecord(db.attractions[index], {
      name: req.body.name,
      description: req.body.description || "",
      category: req.body.category || "",
      location: req.body.location || "",
      timings: req.body.timings || "",
      ticketPrice: req.body.ticketPrice || "",
      mapUrl: req.body.mapUrl || ""
    });

    await writeDb(db);
    res.json(db.attractions[index]);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error updating attraction ❌");
  }
});

app.delete("/attractions/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    const attraction = getOwnedAttraction(db, req.params.id, req.user.id);

    if (!attraction) {
      return res.status(404).send("Attraction not found ❌");
    }

    db.attractions = db.attractions.filter((item) => item._id !== req.params.id);
    db.reviews = db.reviews.filter((item) => item.attractionId !== req.params.id);
    db.photos = db.photos.filter((item) => item.attractionId !== req.params.id);
    db.favorites = db.favorites.filter((item) => item.attractionId !== req.params.id);
    db.bookings = db.bookings.filter((item) => item.attractionId !== req.params.id);

    await writeDb(db);
    res.send("Attraction deleted successfully 🗺️");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error deleting attraction ❌");
  }
});

app.get("/attractions/:attractionId/reviews", auth, async (req, res) => {
  try {
    const db = await readDb();
    const attraction = getOwnedAttraction(db, req.params.attractionId, req.user.id);

    if (!attraction) {
      return res.status(404).send("Attraction not found ❌");
    }

    const reviews = db.reviews
      .filter((item) => item.attractionId === req.params.attractionId && item.userId === req.user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json(reviews);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching reviews ❌");
  }
});

app.post("/attractions/:attractionId/reviews", auth, async (req, res) => {
  try {
    const db = await readDb();
    const attraction = getOwnedAttraction(db, req.params.attractionId, req.user.id);

    if (!attraction) {
      return res.status(404).send("Attraction not found ❌");
    }

    const review = createRecord({
      attractionId: req.params.attractionId,
      userId: req.user.id,
      rating: Number(req.body.rating),
      comment: req.body.comment || ""
    });

    db.reviews.push(review);
    await writeDb(db);
    res.status(201).json(review);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error adding review ❌");
  }
});

app.put("/reviews/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    const index = db.reviews.findIndex(
      (item) => item._id === req.params.id && item.userId === req.user.id
    );

    if (index === -1) {
      return res.status(404).send("Review not found ❌");
    }

    db.reviews[index] = touchRecord(db.reviews[index], {
      rating: Number(req.body.rating),
      comment: req.body.comment || ""
    });

    await writeDb(db);
    res.json(db.reviews[index]);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error updating review ❌");
  }
});

app.delete("/reviews/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    db.reviews = db.reviews.filter(
      (item) => !(item._id === req.params.id && item.userId === req.user.id)
    );

    await writeDb(db);
    res.send("Review deleted successfully ✅");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error deleting review ❌");
  }
});

app.get("/attractions/:attractionId/photos", auth, async (req, res) => {
  try {
    const db = await readDb();
    const attraction = getOwnedAttraction(db, req.params.attractionId, req.user.id);

    if (!attraction) {
      return res.status(404).send("Attraction not found ❌");
    }

    const photos = db.photos
      .filter((item) => item.attractionId === req.params.attractionId && item.userId === req.user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json(photos);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching photos ❌");
  }
});

app.post("/attractions/:attractionId/photos", auth, async (req, res) => {
  try {
    const db = await readDb();
    const attraction = getOwnedAttraction(db, req.params.attractionId, req.user.id);

    if (!attraction) {
      return res.status(404).send("Attraction not found ❌");
    }

    const photo = createRecord({
      attractionId: req.params.attractionId,
      userId: req.user.id,
      imageUrl: req.body.imageUrl,
      caption: req.body.caption || ""
    });

    db.photos.push(photo);
    await writeDb(db);
    res.status(201).json(photo);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error adding photo ❌");
  }
});

app.put("/photos/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    const index = db.photos.findIndex(
      (item) => item._id === req.params.id && item.userId === req.user.id
    );

    if (index === -1) {
      return res.status(404).send("Photo not found ❌");
    }

    db.photos[index] = touchRecord(db.photos[index], {
      imageUrl: req.body.imageUrl,
      caption: req.body.caption || ""
    });

    await writeDb(db);
    res.json(db.photos[index]);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error updating photo ❌");
  }
});

app.delete("/photos/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    db.photos = db.photos.filter(
      (item) => !(item._id === req.params.id && item.userId === req.user.id)
    );

    await writeDb(db);
    res.send("Photo deleted successfully ✅");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error deleting photo ❌");
  }
});

app.get("/favorites", auth, async (req, res) => {
  try {
    const db = await readDb();
    const favorites = db.favorites
      .filter((item) => item.userId === req.user.id)
      .map((favorite) => ({
        ...favorite,
        attractionId: db.attractions.find((item) => item._id === favorite.attractionId) || null
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json(favorites);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching favorites ❌");
  }
});

app.post("/favorites/:attractionId", auth, async (req, res) => {
  try {
    const db = await readDb();
    const attraction = getOwnedAttraction(db, req.params.attractionId, req.user.id);

    if (!attraction) {
      return res.status(404).send("Attraction not found ❌");
    }

    const existing = db.favorites.find(
      (item) => item.attractionId === req.params.attractionId && item.userId === req.user.id
    );

    if (existing) {
      return res.json(existing);
    }

    const favorite = createRecord({
      attractionId: req.params.attractionId,
      userId: req.user.id
    });

    db.favorites.push(favorite);
    await writeDb(db);
    res.json(favorite);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error saving favorite ❌");
  }
});

app.delete("/favorites/:attractionId", auth, async (req, res) => {
  try {
    const db = await readDb();
    db.favorites = db.favorites.filter(
      (item) => !(item.attractionId === req.params.attractionId && item.userId === req.user.id)
    );

    await writeDb(db);
    res.send("Favorite removed successfully ✅");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error removing favorite ❌");
  }
});

app.get("/bookings", auth, async (req, res) => {
  try {
    const db = await readDb();
    const bookings = db.bookings
      .filter((item) => item.userId === req.user.id)
      .map((booking) => ({
        ...booking,
        attractionId: db.attractions.find((item) => item._id === booking.attractionId) || null
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json(bookings);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching bookings ❌");
  }
});

app.post("/bookings", auth, async (req, res) => {
  try {
    const db = await readDb();
    const attraction = getOwnedAttraction(db, req.body.attractionId, req.user.id);

    if (!attraction) {
      return res.status(404).send("Attraction not found ❌");
    }

    const booking = createRecord({
      attractionId: req.body.attractionId,
      userId: req.user.id,
      visitDate: req.body.visitDate,
      travelers: Number(req.body.travelers || 1),
      notes: req.body.notes || "",
      status: req.body.status || "Planned"
    });

    db.bookings.push(booking);
    await writeDb(db);

    res.status(201).json({
      ...booking,
      attractionId: attraction
    });
  } catch (error) {
    console.log(error);
    res.status(500).send("Error creating booking ❌");
  }
});

app.put("/bookings/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    const index = db.bookings.findIndex(
      (item) => item._id === req.params.id && item.userId === req.user.id
    );

    if (index === -1) {
      return res.status(404).send("Booking not found ❌");
    }

    db.bookings[index] = touchRecord(db.bookings[index], {
      attractionId: req.body.attractionId,
      visitDate: req.body.visitDate,
      travelers: Number(req.body.travelers || 1),
      notes: req.body.notes || "",
      status: req.body.status || "Planned"
    });

    await writeDb(db);

    res.json({
      ...db.bookings[index],
      attractionId: db.attractions.find((item) => item._id === db.bookings[index].attractionId) || null
    });
  } catch (error) {
    console.log(error);
    res.status(500).send("Error updating booking ❌");
  }
});

app.delete("/bookings/:id", auth, async (req, res) => {
  try {
    const db = await readDb();
    db.bookings = db.bookings.filter(
      (item) => !(item._id === req.params.id && item.userId === req.user.id)
    );

    await writeDb(db);
    res.send("Booking deleted successfully ✅");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error deleting booking ❌");
  }
});

ensureDb()
  .then(() => {
    console.log("Local demo database ready ✅");
    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://${HOST}:${PORT} 🚀`);
    });
  })
  .catch((error) => {
    console.log("Failed to start local demo database ❌");
    console.log(error);
    process.exit(1);
  });
