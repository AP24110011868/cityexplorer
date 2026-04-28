import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000/api";

const EMPTY_AUTH = {
  name: "",
  email: "",
  password: "",
  loginRole: "user"
};

const EMPTY_CITY = {
  name: "",
  description: "",
  bestTimeToVisit: "",
  travelTips: "",
  latitude: "",
  longitude: "",
  imageUrl: ""
};

const EMPTY_ATTRACTION = {
  cityId: "",
  name: "",
  description: "",
  category: "",
  location: "",
  timings: "",
  ticketPrice: "",
  mapUrl: ""
};

const EMPTY_REVIEW = {
  rating: "5",
  comment: ""
};

const EMPTY_BOOKING = {
  attractionId: "",
  visitDate: "",
  tickets: "1",
  notes: "",
  status: "Planned"
};

const getIdValue = (value) => (typeof value === "object" ? value?._id || "" : value || "");

const normalizeNumber = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const parsed = Number(String(value).trim());
  return Number.isNaN(parsed) ? null : parsed;
};

const parseTicketPrice = (ticketPrice) => {
  if (!ticketPrice) {
    return null;
  }

  const normalized = String(ticketPrice).replace(/[^0-9.]/g, "");
  const parsed = Number(normalized);
  return Number.isNaN(parsed) ? null : parsed;
};

function App() {
  const [mode, setMode] = useState("login");
  const [authForm, setAuthForm] = useState(EMPTY_AUTH);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const [cities, setCities] = useState([]);
  const [attractions, setAttractions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedCityId, setSelectedCityId] = useState("");
  const [selectedAttractionId, setSelectedAttractionId] = useState("");
  const [cityForm, setCityForm] = useState(EMPTY_CITY);
  const [attractionForm, setAttractionForm] = useState(EMPTY_ATTRACTION);
  const [reviewForm, setReviewForm] = useState(EMPTY_REVIEW);
  const [bookingForm, setBookingForm] = useState(EMPTY_BOOKING);
  const [editingCityId, setEditingCityId] = useState("");
  const [editingAttractionId, setEditingAttractionId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [weather, setWeather] = useState(null);
  const [weatherStatus, setWeatherStatus] = useState("Select a city with coordinates to view weather.");
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const authHeaders = useMemo(
    () =>
      token
        ? {
            Authorization: `Bearer ${token}`
          }
        : {},
    [token]
  );

  const isAdmin = user?.role === "admin";
  const selectedCity = cities.find((city) => city._id === selectedCityId) || null;
  const selectedAttraction =
    attractions.find((attraction) => attraction._id === selectedAttractionId) || null;

  const attractionCategories = useMemo(() => {
    const categories = attractions
      .map((attraction) => attraction.category?.trim())
      .filter(Boolean);

    return ["All", ...new Set(categories)];
  }, [attractions]);

  const filteredAttractions = useMemo(() => {
    return attractions.filter((attraction) => {
      const attractionCityId = getIdValue(attraction.cityId);
      const matchesCity = !selectedCityId || attractionCityId === selectedCityId;
      const matchesSearch =
        !searchQuery ||
        `${attraction.name} ${attraction.description} ${attraction.location}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesCategory =
        categoryFilter === "All" || attraction.category === categoryFilter;

      return matchesCity && matchesSearch && matchesCategory;
    });
  }, [attractions, categoryFilter, searchQuery, selectedCityId]);

  const filteredReviews = useMemo(() => {
    return reviews.filter(
      (review) => getIdValue(review.attractionId) === selectedAttractionId
    );
  }, [reviews, selectedAttractionId]);

  const favoriteAttractionIds = useMemo(
    () => new Set(favorites.map((favorite) => getIdValue(favorite.attractionId))),
    [favorites]
  );

  const selectedAttractionReviewsCount = filteredReviews.length;
  const selectedAttractionAverageRating = selectedAttractionReviewsCount
    ? (
        filteredReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /
        selectedAttractionReviewsCount
      ).toFixed(1)
    : "N/A";

  const estimatedTicketTotal = useMemo(() => {
    const price = parseTicketPrice(selectedAttraction?.ticketPrice);
    const tickets = Number(bookingForm.tickets || 0);

    if (!price || !tickets) {
      return null;
    }

    return price * tickets;
  }, [bookingForm.tickets, selectedAttraction?.ticketPrice]);

  const resetAuthForm = () => setAuthForm(EMPTY_AUTH);
  const resetCityForm = () => {
    setCityForm(EMPTY_CITY);
    setEditingCityId("");
  };
  const resetAttractionForm = () => {
    setAttractionForm((current) => ({
      ...EMPTY_ATTRACTION,
      cityId: current.cityId || selectedCityId || ""
    }));
    setEditingAttractionId("");
  };
  const resetReviewForm = () => setReviewForm(EMPTY_REVIEW);
  const resetBookingForm = () =>
    setBookingForm((current) => ({
      ...EMPTY_BOOKING,
      attractionId: current.attractionId || selectedAttractionId || ""
    }));

  const loadCities = async () => {
    const response = await axios.get(`${API_BASE_URL}/cities`);
    setCities(response.data);
    setSelectedCityId((current) => {
      if (!response.data.length) {
        return "";
      }

      return response.data.some((city) => city._id === current)
        ? current
        : response.data[0]._id;
    });
  };

  const loadAttractions = async (cityId = "") => {
    const query = cityId ? `?cityId=${cityId}` : "";
    const response = await axios.get(`${API_BASE_URL}/attractions${query}`);
    setAttractions(response.data);
    setSelectedAttractionId((current) => {
      if (!response.data.length) {
        return "";
      }

      return response.data.some((attraction) => attraction._id === current)
        ? current
        : response.data[0]._id;
    });
  };

  const loadReviews = async (attractionId = "") => {
    const query = attractionId ? `?attractionId=${attractionId}` : "";
    const response = await axios.get(`${API_BASE_URL}/reviews${query}`);
    setReviews(response.data);
  };

  const loadFavorites = async () => {
    if (!token) {
      setFavorites([]);
      return;
    }

    const response = await axios.get(`${API_BASE_URL}/favorites`, {
      headers: authHeaders
    });
    setFavorites(response.data);
  };

  const loadBookings = async () => {
    if (!token) {
      setBookings([]);
      return;
    }

    const response = await axios.get(`${API_BASE_URL}/bookings`, {
      headers: authHeaders
    });
    setBookings(response.data);
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await loadCities();
      } catch (error) {
        setStatusMessage(error.response?.data?.message || error.message);
      }
    };

    bootstrap();
  }, []);

  useEffect(() => {
    const syncAttractions = async () => {
      try {
        await loadAttractions(selectedCityId);
      } catch (error) {
        setStatusMessage(error.response?.data?.message || error.message);
      }
    };

    syncAttractions();
  }, [selectedCityId]);

  useEffect(() => {
    const syncReviews = async () => {
      try {
        await loadReviews(selectedAttractionId);
      } catch (error) {
        setStatusMessage(error.response?.data?.message || error.message);
      }
    };

    syncReviews();
  }, [selectedAttractionId]);

  useEffect(() => {
    const syncPrivateCollections = async () => {
      if (!token) {
        setFavorites([]);
        setBookings([]);
        return;
      }

      try {
        const [favoriteResponse, bookingResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/favorites`, {
            headers: authHeaders
          }),
          axios.get(`${API_BASE_URL}/bookings`, {
            headers: authHeaders
          })
        ]);
        setFavorites(favoriteResponse.data);
        setBookings(bookingResponse.data);
      } catch (error) {
        setStatusMessage(error.response?.data?.message || error.message);
      }
    };

    syncPrivateCollections();
  }, [token, authHeaders]);

  useEffect(() => {
    setAttractionForm((current) => ({
      ...current,
      cityId: current.cityId || selectedCityId || ""
    }));
  }, [selectedCityId]);

  useEffect(() => {
    setBookingForm((current) => ({
      ...current,
      attractionId: current.attractionId || selectedAttractionId || ""
    }));
  }, [selectedAttractionId]);

  useEffect(() => {
    const loadWeather = async () => {
      if (
        selectedCity?.latitude === null ||
        selectedCity?.latitude === undefined ||
        selectedCity?.longitude === null ||
        selectedCity?.longitude === undefined
      ) {
        setWeather(null);
        setWeatherStatus("Add latitude and longitude to this city to show live weather.");
        return;
      }

      try {
        setWeatherStatus("Loading live weather...");
        const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
          params: {
            latitude: selectedCity.latitude,
            longitude: selectedCity.longitude,
            current: "temperature_2m,weather_code,wind_speed_10m",
            timezone: "auto"
          }
        });

        setWeather(response.data.current || null);
        setWeatherStatus("Live weather loaded");
      } catch (error) {
        setWeather(null);
        setWeatherStatus("Weather service is unavailable right now.");
      }
    };

    loadWeather();
  }, [selectedCity]);

  const register = async () => {
    setIsSubmitting(true);
    setStatusMessage("");

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, authForm);
      setStatusMessage(response.data.message);
      setMode("login");
      setAuthForm((current) => ({
        ...EMPTY_AUTH,
        email: current.email
      }));
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const login = async () => {
    setIsSubmitting(true);
    setStatusMessage("");

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: authForm.email,
        password: authForm.password
      });

      if (response.data.user.role !== authForm.loginRole) {
        setStatusMessage(
          authForm.loginRole === "admin"
            ? "This account is not an admin account"
            : "Please use the correct login type"
        );
        return;
      }

      setToken(response.data.token);
      setUser(response.data.user);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      setStatusMessage(response.data.message);
      setAuthForm(EMPTY_AUTH);
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const logout = () => {
    setToken("");
    setUser(null);
    setFavorites([]);
    setBookings([]);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    resetAuthForm();
    setStatusMessage("Logged out successfully");
  };

  const saveCity = async () => {
    setIsSubmitting(true);
    setStatusMessage("");

    const normalizedLatitude = normalizeNumber(cityForm.latitude);
    const normalizedLongitude = normalizeNumber(cityForm.longitude);

    if (cityForm.latitude !== "" && normalizedLatitude === null) {
      setStatusMessage("Enter latitude as a valid number, for example 12.9716");
      setIsSubmitting(false);
      return;
    }

    if (cityForm.longitude !== "" && normalizedLongitude === null) {
      setStatusMessage("Enter longitude as a valid number, for example 77.5946");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      ...cityForm,
      latitude: normalizedLatitude,
      longitude: normalizedLongitude
    };

    try {
      if (editingCityId) {
        await axios.put(`${API_BASE_URL}/cities/${editingCityId}`, payload, {
          headers: authHeaders
        });
        setStatusMessage("City updated successfully");
      } else {
        await axios.post(`${API_BASE_URL}/cities`, payload, {
          headers: authHeaders
        });
        setStatusMessage("City added successfully");
      }

      resetCityForm();
      await loadCities();
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const editCity = (city) => {
    setEditingCityId(city._id);
    setCityForm({
      name: city.name || "",
      description: city.description || "",
      bestTimeToVisit: city.bestTimeToVisit || "",
      travelTips: city.travelTips || "",
      latitude: city.latitude ?? "",
      longitude: city.longitude ?? "",
      imageUrl: city.imageUrl || ""
    });
  };

  const deleteCity = async (cityId) => {
    try {
      await axios.delete(`${API_BASE_URL}/cities/${cityId}`, {
        headers: authHeaders
      });
      setStatusMessage("City deleted successfully");
      if (editingCityId === cityId) {
        resetCityForm();
      }
      await loadCities();
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    }
  };

  const saveAttraction = async () => {
    setIsSubmitting(true);
    setStatusMessage("");

    const payload = {
      ...attractionForm
    };

    try {
      if (editingAttractionId) {
        await axios.put(`${API_BASE_URL}/attractions/${editingAttractionId}`, payload, {
          headers: authHeaders
        });
        setStatusMessage("Attraction updated successfully");
      } else {
        await axios.post(`${API_BASE_URL}/attractions`, payload, {
          headers: authHeaders
        });
        setStatusMessage("Attraction added successfully");
      }

      resetAttractionForm();
      await loadAttractions(selectedCityId);
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const editAttraction = (attraction) => {
    setEditingAttractionId(attraction._id);
    setAttractionForm({
      cityId: getIdValue(attraction.cityId),
      name: attraction.name || "",
      description: attraction.description || "",
      category: attraction.category || "",
      location: attraction.location || "",
      timings: attraction.timings || "",
      ticketPrice: attraction.ticketPrice || "",
      mapUrl: attraction.mapUrl || ""
    });
  };

  const deleteAttraction = async (attractionId) => {
    try {
      await axios.delete(`${API_BASE_URL}/attractions/${attractionId}`, {
        headers: authHeaders
      });
      setStatusMessage("Attraction deleted successfully");
      if (editingAttractionId === attractionId) {
        resetAttractionForm();
      }
      await loadAttractions(selectedCityId);
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    }
  };

  const addReview = async () => {
    if (!selectedAttractionId) {
      setStatusMessage("Select an attraction first");
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("");

    try {
      await axios.post(
        `${API_BASE_URL}/reviews`,
        {
          attractionId: selectedAttractionId,
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment
        },
        {
          headers: authHeaders
        }
      );

      resetReviewForm();
      setStatusMessage("Review added successfully");
      await loadReviews(selectedAttractionId);
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleFavorite = async (attractionId) => {
    if (!token) {
      setStatusMessage("Log in first to save favorites");
      return;
    }

    try {
      if (favoriteAttractionIds.has(attractionId)) {
        await axios.delete(`${API_BASE_URL}/favorites/${attractionId}`, {
          headers: authHeaders
        });
        setStatusMessage("Removed from favorites");
      } else {
        await axios.post(
          `${API_BASE_URL}/favorites`,
          { attractionId },
          { headers: authHeaders }
        );
        setStatusMessage("Saved to favorites");
      }

      await loadFavorites();
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    }
  };

  const createBooking = async () => {
    if (!bookingForm.attractionId) {
      setStatusMessage("Select an attraction to create a booking");
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("");

    try {
      await axios.post(
        `${API_BASE_URL}/bookings`,
        {
          ...bookingForm,
          tickets: Number(bookingForm.tickets)
        },
        {
          headers: authHeaders
        }
      );
      resetBookingForm();
      setStatusMessage("Booking added to itinerary");
      await loadBookings();
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateBookingStatus = async (booking, status) => {
    try {
      await axios.put(
        `${API_BASE_URL}/bookings/${booking._id}`,
        {
          visitDate: booking.visitDate,
          tickets: booking.tickets,
          notes: booking.notes,
          status
        },
        {
          headers: authHeaders
        }
      );
      setStatusMessage(`Booking marked as ${status}`);
      await loadBookings();
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    }
  };

  const deleteBooking = async (bookingId) => {
    try {
      await axios.delete(`${API_BASE_URL}/bookings/${bookingId}`, {
        headers: authHeaders
      });
      setStatusMessage("Booking removed from itinerary");
      await loadBookings();
    } catch (error) {
      setStatusMessage(error.response?.data?.message || error.message);
    }
  };

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="hero-copy-block">
          <p className="eyebrow">Luxury City Travel Planner</p>
          <h1>CityExplorer</h1>
          <p className="hero-copy">
            Discover cities, check live weather, compare nearby attractions, save favorites,
            and build a full visit itinerary with ticket planning.
          </p>
          <div className="hero-points">
            <span>Weather insights</span>
            <span>Favorites</span>
            <span>Bookings & itinerary</span>
          </div>
        </div>

        <aside className="hero-sidecard">
          <p className="eyebrow">Experience Flow</p>
          <h3>Plan the trip from city selection to final visit</h3>
          <p>
            The app now covers destination discovery, attraction details, travel planning,
            ticket estimation, and user engagement in one dashboard.
          </p>
          <div className="hero-metrics">
            <div>
              <span>Cities</span>
              <strong>{cities.length}</strong>
            </div>
            <div>
              <span>Favorites</span>
              <strong>{favorites.length}</strong>
            </div>
            <div>
              <span>Bookings</span>
              <strong>{bookings.length}</strong>
            </div>
          </div>
        </aside>
      </section>

      <section className="content-panel">
        {!token ? (
          <>
            <div className="panel-tabs">
              <button
                className={mode === "login" ? "active" : ""}
                onClick={() => setMode("login")}
                type="button"
              >
                Login
              </button>
              <button
                className={mode === "register" ? "active" : ""}
                onClick={() => setMode("register")}
                type="button"
              >
                Register
              </button>
            </div>

            <div className="auth-layout">
              <div className="form-card auth-card">
                <div className="section-heading">
                  <h2>{mode === "login" ? "Welcome back" : "Create an account"}</h2>
                  <p className="section-copy">
                    {mode === "login"
                      ? "Log in to review attractions, save places, and manage your itinerary."
                      : "Create a traveler account. The admin email will be assigned its admin role during registration."}
                  </p>
                </div>

                {mode === "login" && (
                  <div className="panel-tabs role-tabs">
                    <button
                      className={authForm.loginRole === "user" ? "active" : ""}
                      onClick={() =>
                        setAuthForm((current) => ({ ...current, loginRole: "user" }))
                      }
                      type="button"
                    >
                      User
                    </button>
                    <button
                      className={authForm.loginRole === "admin" ? "active" : ""}
                      onClick={() =>
                        setAuthForm((current) => ({ ...current, loginRole: "admin" }))
                      }
                      type="button"
                    >
                      Admin
                    </button>
                  </div>
                )}

                {mode === "register" && (
                  <input
                    className="text-input"
                    placeholder="Full name"
                    value={authForm.name}
                    onChange={(e) =>
                      setAuthForm((current) => ({ ...current, name: e.target.value }))
                    }
                  />
                )}

                <input
                  className="text-input"
                  placeholder="Email"
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm((current) => ({ ...current, email: e.target.value }))
                  }
                />

                <input
                  className="text-input"
                  placeholder="Password"
                  type="password"
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm((current) => ({ ...current, password: e.target.value }))
                  }
                />

                <button
                  className="primary-button"
                  onClick={mode === "login" ? login : register}
                  type="button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Please wait..." : mode === "login" ? "Login" : "Register"}
                </button>
              </div>

              <div className="auth-showcase">
                <article className="showcase-card">
                  <p className="showcase-stat">Explore</p>
                  <h3>Browse cities with travel tips and live weather</h3>
                  <p>
                    Each city can include description, image, coordinates, best time to visit,
                    and local travel advice.
                  </p>
                </article>
                <article className="showcase-card">
                  <p className="showcase-stat">Compare</p>
                  <h3>Filter attractions by search and category</h3>
                  <p>
                    Travelers can narrow down monuments, museums, parks, and cultural spots
                    faster.
                  </p>
                </article>
                <article className="showcase-card accent-card">
                  <p className="showcase-stat">Plan</p>
                  <h3>Save favorites and manage a full itinerary</h3>
                  <p>
                    Users can bookmark attractions, estimate ticket totals, and track bookings
                    as planned, booked, or visited.
                  </p>
                </article>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="dashboard-header">
              <div>
                <p className="eyebrow">Traveler Dashboard</p>
                <h2>{user?.name}</h2>
                <p className="section-copy">
                  Signed in as <strong>{user?.role}</strong>
                </p>
              </div>
              <button className="secondary-button" onClick={logout} type="button">
                Logout
              </button>
            </div>

            <div className="stats-grid">
              <article className="stat-card">
                <span>Cities</span>
                <strong>{cities.length}</strong>
              </article>
              <article className="stat-card">
                <span>Attractions</span>
                <strong>{filteredAttractions.length}</strong>
              </article>
              <article className="stat-card">
                <span>Favorites</span>
                <strong>{favorites.length}</strong>
              </article>
              <article className="stat-card">
                <span>Bookings</span>
                <strong>{bookings.length}</strong>
              </article>
              <article className="stat-card">
                <span>Reviews</span>
                <strong>{filteredReviews.length}</strong>
              </article>
            </div>

            <div className="overview-grid">
              <article className="overview-card spotlight-card">
                <div className="overview-copy">
                  <p className="eyebrow">Selected City</p>
                  <h3>{selectedCity?.name || "Pick a city to begin"}</h3>
                  <p>
                    {selectedCity?.description ||
                      "Browse the available destinations to unlock weather, tips, and attractions."}
                  </p>
                </div>
                <div className="overview-badge">
                  <span>{selectedCity ? "Trip" : "..."}</span>
                  <small>{selectedCity?.bestTimeToVisit || "Best time not set"}</small>
                </div>
              </article>

              <article className="overview-card digest-card">
                <p className="eyebrow">Weather & Info</p>
                <h3>Travel insight</h3>
                <p>{weatherStatus}</p>
                <div className="digest-row">
                  <span>Temperature</span>
                  <strong>
                    {weather?.temperature_2m !== undefined
                      ? `${weather.temperature_2m}°C`
                      : "N/A"}
                  </strong>
                </div>
                <div className="digest-row">
                  <span>Wind</span>
                  <strong>
                    {weather?.wind_speed_10m !== undefined
                      ? `${weather.wind_speed_10m} km/h`
                      : "N/A"}
                  </strong>
                </div>
                <div className="digest-row">
                  <span>Travel tips</span>
                  <strong>{selectedCity?.travelTips || "Add city travel tips"}</strong>
                </div>
              </article>

              <article className="overview-card quote-card">
                <p className="eyebrow">Trip Snapshot</p>
                <h3>Selected attraction</h3>
                <p>
                  {selectedAttraction?.name
                    ? `${selectedAttraction.name} is ready for reviews, favorites, and booking planning.`
                    : "Open an attraction to view details, ticket estimate, and map link."}
                </p>
                <div className="digest-row">
                  <span>Average rating</span>
                  <strong>{selectedAttractionAverageRating}</strong>
                </div>
                <div className="digest-row">
                  <span>Ticket price</span>
                  <strong>{selectedAttraction?.ticketPrice || "Not set"}</strong>
                </div>
              </article>
            </div>

            <div className="dashboard-grid">
              <div className="list-card">
                <div className="list-header">
                  <h3>Cities</h3>
                </div>
                {cities.length === 0 ? (
                  <p className="empty-state">No cities available yet.</p>
                ) : (
                  <div className="city-list">
                    {cities.map((city) => (
                      <article
                        className={`city-item ${selectedCityId === city._id ? "selected-card" : ""}`}
                        key={city._id}
                      >
                        <div>
                          <h4>{city.name}</h4>
                          <p>{city.description}</p>
                          <p>{city.bestTimeToVisit || "Best time not added yet"}</p>
                        </div>
                        <div className="city-actions">
                          <button
                            className="ghost-button"
                            onClick={() => setSelectedCityId(city._id)}
                            type="button"
                          >
                            Explore
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                className="ghost-button"
                                onClick={() => editCity(city)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="danger-button"
                                onClick={() => deleteCity(city._id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <div className="list-card">
                <div className="list-header">
                  <h3>City details</h3>
                  <select
                    className="text-input city-select"
                    value={selectedCityId}
                    onChange={(e) => setSelectedCityId(e.target.value)}
                  >
                    <option value="">Select city</option>
                    {cities.map((city) => (
                      <option key={city._id} value={city._id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedCity ? (
                  <>
                    {selectedCity.imageUrl && (
                      <div className="photo-grid">
                        <article className="photo-card">
                          <img
                            alt={selectedCity.name}
                            className="photo-preview"
                            src={selectedCity.imageUrl}
                          />
                          <div className="photo-copy">
                            <p>
                              <strong>{selectedCity.name}</strong>
                            </p>
                            <p>{selectedCity.description}</p>
                          </div>
                        </article>
                      </div>
                    )}

                    <div className="detail-grid">
                      <div>
                        <strong>Best time</strong>
                        <p>{selectedCity.bestTimeToVisit || "Not provided"}</p>
                      </div>
                      <div>
                        <strong>Latitude</strong>
                        <p>{selectedCity.latitude ?? "Not provided"}</p>
                      </div>
                      <div>
                        <strong>Longitude</strong>
                        <p>{selectedCity.longitude ?? "Not provided"}</p>
                      </div>
                      <div>
                        <strong>Travel tips</strong>
                        <p>{selectedCity.travelTips || "Not provided"}</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="empty-state">Select a city to see travel information.</p>
                )}
              </div>
            </div>

            {isAdmin && (
              <div className="community-grid">
                <div className="form-card">
                  <div className="section-heading">
                    <h3>{editingCityId ? "Edit city" : "Add city"}</h3>
                    <p className="section-copy">
                      Add weather-ready coordinates, travel tips, and an image to make the city
                      card richer.
                    </p>
                  </div>
                  <input
                    className="text-input"
                    placeholder="City name"
                    value={cityForm.name}
                    onChange={(e) =>
                      setCityForm((current) => ({ ...current, name: e.target.value }))
                    }
                  />
                  <textarea
                    className="text-input text-area"
                    placeholder="City description"
                    value={cityForm.description}
                    onChange={(e) =>
                      setCityForm((current) => ({ ...current, description: e.target.value }))
                    }
                  />
                  <input
                    className="text-input"
                    placeholder="Best time to visit"
                    value={cityForm.bestTimeToVisit}
                    onChange={(e) =>
                      setCityForm((current) => ({
                        ...current,
                        bestTimeToVisit: e.target.value
                      }))
                    }
                  />
                  <textarea
                    className="text-input text-area"
                    placeholder="Travel tips"
                    value={cityForm.travelTips}
                    onChange={(e) =>
                      setCityForm((current) => ({ ...current, travelTips: e.target.value }))
                    }
                  />
                  <div className="two-column">
                    <input
                      className="text-input"
                      placeholder="Latitude"
                      step="any"
                      type="number"
                      value={cityForm.latitude}
                      onChange={(e) =>
                        setCityForm((current) => ({ ...current, latitude: e.target.value }))
                      }
                    />
                    <input
                      className="text-input"
                      placeholder="Longitude"
                      step="any"
                      type="number"
                      value={cityForm.longitude}
                      onChange={(e) =>
                        setCityForm((current) => ({ ...current, longitude: e.target.value }))
                      }
                    />
                  </div>
                  <input
                    className="text-input"
                    placeholder="City image URL"
                    value={cityForm.imageUrl}
                    onChange={(e) =>
                      setCityForm((current) => ({ ...current, imageUrl: e.target.value }))
                    }
                  />
                  <button className="primary-button" onClick={saveCity} type="button">
                    {editingCityId ? "Update city" : "Add city"}
                  </button>
                  {editingCityId && (
                    <button className="ghost-button" onClick={resetCityForm} type="button">
                      Cancel edit
                    </button>
                  )}
                </div>

                <div className="form-card">
                  <div className="section-heading">
                    <h3>{editingAttractionId ? "Edit attraction" : "Add attraction"}</h3>
                    <p className="section-copy">
                      Include timings, ticket price, and map link so users can plan
                      visits realistically.
                    </p>
                  </div>
                  <select
                    className="text-input"
                    value={attractionForm.cityId}
                    onChange={(e) =>
                      setAttractionForm((current) => ({ ...current, cityId: e.target.value }))
                    }
                  >
                    <option value="">Select city</option>
                    {cities.map((city) => (
                      <option key={city._id} value={city._id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  <input
                    className="text-input"
                    placeholder="Attraction name"
                    value={attractionForm.name}
                    onChange={(e) =>
                      setAttractionForm((current) => ({ ...current, name: e.target.value }))
                    }
                  />
                  <textarea
                    className="text-input text-area"
                    placeholder="Attraction description"
                    value={attractionForm.description}
                    onChange={(e) =>
                      setAttractionForm((current) => ({
                        ...current,
                        description: e.target.value
                      }))
                    }
                  />
                  <div className="two-column">
                    <input
                      className="text-input"
                      placeholder="Category"
                      value={attractionForm.category}
                      onChange={(e) =>
                        setAttractionForm((current) => ({
                          ...current,
                          category: e.target.value
                        }))
                      }
                    />
                  </div>
                  <input
                    className="text-input"
                    placeholder="Location"
                    value={attractionForm.location}
                    onChange={(e) =>
                      setAttractionForm((current) => ({
                        ...current,
                        location: e.target.value
                      }))
                    }
                  />
                  <div className="two-column">
                    <input
                      className="text-input"
                      placeholder="Timings"
                      value={attractionForm.timings}
                      onChange={(e) =>
                        setAttractionForm((current) => ({
                          ...current,
                          timings: e.target.value
                        }))
                      }
                    />
                    <input
                      className="text-input"
                      placeholder="Ticket price"
                      value={attractionForm.ticketPrice}
                      onChange={(e) =>
                        setAttractionForm((current) => ({
                          ...current,
                          ticketPrice: e.target.value
                        }))
                      }
                    />
                  </div>
                  <input
                    className="text-input"
                    placeholder="Map URL"
                    value={attractionForm.mapUrl}
                    onChange={(e) =>
                      setAttractionForm((current) => ({ ...current, mapUrl: e.target.value }))
                    }
                  />
                  <button className="primary-button" onClick={saveAttraction} type="button">
                    {editingAttractionId ? "Update attraction" : "Add attraction"}
                  </button>
                  {editingAttractionId && (
                    <button className="ghost-button" onClick={resetAttractionForm} type="button">
                      Cancel edit
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="list-card attractions-panel">
              <div className="list-header">
                <h3>Explore attractions</h3>
              </div>
              <div className="filter-row">
                <input
                  className="text-input"
                  placeholder="Search by attraction name or location"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="text-input"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {attractionCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="filter-row">
                <select
                  className="text-input"
                  value={selectedCityId}
                  onChange={(e) => setSelectedCityId(e.target.value)}
                >
                  <option value="">All cities</option>
                  {cities.map((city) => (
                    <option key={city._id} value={city._id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="dashboard-grid attraction-grid">
                <div className="list-card">
                  <div className="list-header">
                    <h3>Places</h3>
                  </div>
                  {filteredAttractions.length === 0 ? (
                    <p className="empty-state">No attractions match these filters.</p>
                  ) : (
                    <div className="city-list">
                      {filteredAttractions.map((attraction) => (
                        <article
                          className={`city-item attraction-item ${
                            selectedAttractionId === attraction._id ? "selected-card" : ""
                          }`}
                          key={attraction._id}
                        >
                          <div>
                            <h4>{attraction.name}</h4>
                            <p>{attraction.description}</p>
                            <p>{attraction.location}</p>
                            <p>{attraction.category || "Category not added"}</p>
                          </div>
                          <div className="city-actions">
                            <button
                              className="ghost-button"
                              onClick={() => setSelectedAttractionId(attraction._id)}
                              type="button"
                            >
                              Open
                            </button>
                            <button
                              className="secondary-button"
                              onClick={() => toggleFavorite(attraction._id)}
                              type="button"
                            >
                              {favoriteAttractionIds.has(attraction._id)
                                ? "Saved"
                                : "Save place"}
                            </button>
                            {isAdmin && (
                              <>
                                <button
                                  className="ghost-button"
                                  onClick={() => editAttraction(attraction)}
                                  type="button"
                                >
                                  Edit
                                </button>
                                <button
                                  className="danger-button"
                                  onClick={() => deleteAttraction(attraction._id)}
                                  type="button"
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                <div className="list-card">
                  <div className="list-header">
                    <h3>Place details</h3>
                  </div>
                  {selectedAttraction ? (
                    <>
                      <div className="detail-grid">
                        <div>
                          <strong>Category</strong>
                          <p>{selectedAttraction.category || "Not provided"}</p>
                        </div>
                        <div>
                          <strong>Timings</strong>
                          <p>{selectedAttraction.timings || "Not provided"}</p>
                        </div>
                        <div>
                          <strong>Ticket price</strong>
                          <p>{selectedAttraction.ticketPrice || "Not provided"}</p>
                        </div>
                      </div>

                      <div className="detail-rail">
                        <article className="rail-card">
                          <span>Map</span>
                          <strong>
                            {selectedAttraction.mapUrl ? (
                              <a
                                className="secondary-link"
                                href={selectedAttraction.mapUrl}
                                rel="noreferrer"
                                target="_blank"
                              >
                                Open map
                              </a>
                            ) : (
                              "Map not added"
                            )}
                          </strong>
                        </article>
                        <article className="rail-card">
                          <span>Rating</span>
                          <strong>{selectedAttractionAverageRating}</strong>
                        </article>
                        <article className="rail-card">
                          <span>Reviews</span>
                          <strong>{selectedAttractionReviewsCount}</strong>
                        </article>
                      </div>
                    </>
                  ) : (
                    <p className="empty-state">Choose an attraction to view details.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="community-grid">
              <div className="list-card">
                <div className="list-header">
                  <h3>Traveler reviews</h3>
                </div>
                {filteredReviews.length === 0 ? (
                  <p className="empty-state">No reviews yet for this attraction.</p>
                ) : (
                  <div className="city-list">
                    {filteredReviews.map((review) => (
                      <article className="city-item attraction-item" key={review._id}>
                        <div>
                          <h4>{review.userId?.name || "Traveler"}</h4>
                          <p>{review.rating}/5 stars</p>
                          <p>{review.comment}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-card">
                <div className="section-heading">
                  <h3>Add review</h3>
                  <p className="section-copy">
                    Logged-in users can leave a rating and comment for the selected attraction.
                  </p>
                </div>
                <select
                  className="text-input"
                  value={reviewForm.rating}
                  onChange={(e) =>
                    setReviewForm((current) => ({ ...current, rating: e.target.value }))
                  }
                >
                  <option value="5">5 stars</option>
                  <option value="4">4 stars</option>
                  <option value="3">3 stars</option>
                  <option value="2">2 stars</option>
                  <option value="1">1 star</option>
                </select>
                <textarea
                  className="text-input text-area"
                  placeholder="Write your review"
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm((current) => ({ ...current, comment: e.target.value }))
                  }
                />
                <button
                  className="primary-button"
                  onClick={addReview}
                  type="button"
                  disabled={!selectedAttractionId}
                >
                  Add review
                </button>
              </div>
            </div>

            <div className="community-grid">
              <div className="list-card">
                <div className="list-header">
                  <h3>Saved favorites</h3>
                </div>
                {favorites.length === 0 ? (
                  <p className="empty-state">No saved places yet.</p>
                ) : (
                  <div className="city-list">
                    {favorites.map((favorite) => (
                      <article className="city-item attraction-item" key={favorite._id}>
                        <div>
                          <h4>{favorite.attractionId?.name || "Attraction"}</h4>
                          <p>{favorite.attractionId?.cityId?.name || "City not available"}</p>
                          <p>{favorite.attractionId?.location || "Location not available"}</p>
                        </div>
                        <div className="city-actions">
                          <button
                            className="ghost-button"
                            onClick={() =>
                              setSelectedAttractionId(getIdValue(favorite.attractionId))
                            }
                            type="button"
                          >
                            Open
                          </button>
                          <button
                            className="danger-button"
                            onClick={() => toggleFavorite(getIdValue(favorite.attractionId))}
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-card">
                <div className="section-heading">
                  <h3>Ticket booking & itinerary</h3>
                  <p className="section-copy">
                    Plan a visit, choose ticket count, and track your itinerary status.
                  </p>
                </div>
                <select
                  className="text-input"
                  value={bookingForm.attractionId}
                  onChange={(e) =>
                    setBookingForm((current) => ({
                      ...current,
                      attractionId: e.target.value
                    }))
                  }
                >
                  <option value="">Select attraction</option>
                  {filteredAttractions.map((attraction) => (
                    <option key={attraction._id} value={attraction._id}>
                      {attraction.name}
                    </option>
                  ))}
                </select>
                <div className="two-column">
                  <input
                    className="text-input"
                    type="date"
                    value={bookingForm.visitDate}
                    onChange={(e) =>
                      setBookingForm((current) => ({
                        ...current,
                        visitDate: e.target.value
                      }))
                    }
                  />
                  <input
                    className="text-input"
                    min="1"
                    placeholder="Tickets"
                    type="number"
                    value={bookingForm.tickets}
                    onChange={(e) =>
                      setBookingForm((current) => ({ ...current, tickets: e.target.value }))
                    }
                  />
                </div>
                <select
                  className="text-input"
                  value={bookingForm.status}
                  onChange={(e) =>
                    setBookingForm((current) => ({ ...current, status: e.target.value }))
                  }
                >
                  <option value="Planned">Planned</option>
                  <option value="Booked">Booked</option>
                  <option value="Visited">Visited</option>
                </select>
                <textarea
                  className="text-input text-area"
                  placeholder="Notes for itinerary"
                  value={bookingForm.notes}
                  onChange={(e) =>
                    setBookingForm((current) => ({ ...current, notes: e.target.value }))
                  }
                />
                <div className="detail-grid">
                  <div>
                    <strong>Selected place</strong>
                    <p>{selectedAttraction?.name || "No attraction selected"}</p>
                  </div>
                  <div>
                    <strong>Ticket price</strong>
                    <p>{selectedAttraction?.ticketPrice || "Not available"}</p>
                  </div>
                  <div>
                    <strong>Ticket estimate</strong>
                    <p>{estimatedTicketTotal ? `₹${estimatedTicketTotal}` : "Not available"}</p>
                  </div>
                  <div>
                    <strong>Status</strong>
                    <p>{bookingForm.status}</p>
                  </div>
                </div>
                <button className="primary-button" onClick={createBooking} type="button">
                  Book / add to itinerary
                </button>
              </div>
            </div>

            <div className="list-card">
              <div className="list-header">
                <h3>My bookings & itinerary</h3>
              </div>
              {bookings.length === 0 ? (
                <p className="empty-state">No bookings planned yet.</p>
              ) : (
                <div className="city-list">
                  {bookings.map((booking) => (
                    <article className="city-item attraction-item" key={booking._id}>
                      <div>
                        <h4>{booking.attractionId?.name || "Attraction"}</h4>
                        <p>{booking.attractionId?.cityId?.name || "City not available"}</p>
                        <p>
                          Visit date: {booking.visitDate} • Tickets: {booking.tickets}
                        </p>
                        <p>Status: {booking.status}</p>
                        {booking.notes && <p>{booking.notes}</p>}
                      </div>
                      <div className="city-actions">
                        <button
                          className="ghost-button"
                          onClick={() => updateBookingStatus(booking, "Planned")}
                          type="button"
                        >
                          Planned
                        </button>
                        <button
                          className="secondary-button"
                          onClick={() => updateBookingStatus(booking, "Booked")}
                          type="button"
                        >
                          Booked
                        </button>
                        <button
                          className="ghost-button"
                          onClick={() => updateBookingStatus(booking, "Visited")}
                          type="button"
                        >
                          Visited
                        </button>
                        <button
                          className="danger-button"
                          onClick={() => deleteBooking(booking._id)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {statusMessage && <p className="status-banner">{statusMessage}</p>}
      </section>
    </main>
  );
}

export default App;
