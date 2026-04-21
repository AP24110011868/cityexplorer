import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

const EMPTY_CITY_FORM = {
  name: "",
  country: "",
  description: "",
  bestTimeToVisit: "",
  latitude: "",
  longitude: ""
};

const EMPTY_ATTRACTION_FORM = {
  name: "",
  category: "",
  location: "",
  description: "",
  timings: "",
  ticketPrice: "",
  mapUrl: ""
};

const EMPTY_REVIEW_FORM = {
  rating: "5",
  comment: ""
};

const EMPTY_PHOTO_FORM = {
  imageUrl: "",
  caption: ""
};

const EMPTY_BOOKING_FORM = {
  attractionId: "",
  visitDate: "",
  travelers: 1,
  notes: "",
  status: "Planned"
};

const formatVisitDate = (value) => {
  if (!value) {
    return "Date TBD";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
};

const getCityInitials = (value = "") =>
  value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "CE";

function App() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [cities, setCities] = useState([]);
  const [selectedCityId, setSelectedCityId] = useState("");
  const [cityForm, setCityForm] = useState(EMPTY_CITY_FORM);
  const [editingCityId, setEditingCityId] = useState("");
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  const [attractions, setAttractions] = useState([]);
  const [selectedAttractionId, setSelectedAttractionId] = useState("");
  const [attractionForm, setAttractionForm] = useState(EMPTY_ATTRACTION_FORM);
  const [editingAttractionId, setEditingAttractionId] = useState("");
  const [isLoadingAttractions, setIsLoadingAttractions] = useState(false);
  const [attractionSearch, setAttractionSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState(EMPTY_REVIEW_FORM);
  const [editingReviewId, setEditingReviewId] = useState("");
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);

  const [photos, setPhotos] = useState([]);
  const [photoForm, setPhotoForm] = useState(EMPTY_PHOTO_FORM);
  const [editingPhotoId, setEditingPhotoId] = useState("");
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);

  const [favorites, setFavorites] = useState([]);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [bookingForm, setBookingForm] = useState(EMPTY_BOOKING_FORM);
  const [editingBookingId, setEditingBookingId] = useState("");
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);

  const [weather, setWeather] = useState(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);

  const authHeaders = token ? { Authorization: token } : {};

  const selectedCity = cities.find((city) => city._id === selectedCityId);
  const selectedAttraction = attractions.find(
    (attraction) => attraction._id === selectedAttractionId
  );
  const favoriteIds = new Set(
    favorites.map((item) => item.attractionId?._id || item.attractionId)
  );
  const categoryOptions = [
    "All",
    ...new Set(attractions.map((item) => item.category).filter(Boolean))
  ];
  const filteredAttractions = attractions.filter((attraction) => {
    const matchesSearch =
      attraction.name.toLowerCase().includes(attractionSearch.toLowerCase()) ||
      attraction.location.toLowerCase().includes(attractionSearch.toLowerCase()) ||
      attraction.description.toLowerCase().includes(attractionSearch.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" || attraction.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });
  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : null;
  const featuredCity = selectedCity || cities[0] || null;
  const featuredAttraction = selectedAttraction || filteredAttractions[0] || attractions[0] || null;
  const latestReview = reviews[0] || null;
  const upcomingBooking =
    bookings
      .filter((booking) => booking.visitDate)
      .slice()
      .sort((first, second) => new Date(first.visitDate) - new Date(second.visitDate))[0] ||
    null;
  const visitedCount = bookings.filter((booking) => booking.status === "Visited").length;
  const bookingProgress = bookings.length
    ? Math.round((visitedCount / bookings.length) * 100)
    : 0;
  const topCategories = [...new Set(attractions.map((item) => item.category).filter(Boolean))]
    .slice(0, 3);
  const dashboardPulse = [
    featuredCity?.country || "Curated routes",
    featuredAttraction?.category || "Signature landmarks",
    averageRating ? `${averageRating}/5 community score` : "Fresh traveler notes"
  ];

  const resetAuthForm = () => {
    setName("");
    setEmail("");
    setPassword("");
  };

  const resetCityForm = () => {
    setCityForm(EMPTY_CITY_FORM);
    setEditingCityId("");
  };

  const resetAttractionForm = () => {
    setAttractionForm(EMPTY_ATTRACTION_FORM);
    setEditingAttractionId("");
  };

  const resetReviewForm = () => {
    setReviewForm(EMPTY_REVIEW_FORM);
    setEditingReviewId("");
  };

  const resetPhotoForm = () => {
    setPhotoForm(EMPTY_PHOTO_FORM);
    setEditingPhotoId("");
  };

  const resetBookingForm = () => {
    setBookingForm((current) => ({
      ...EMPTY_BOOKING_FORM,
      attractionId: selectedAttractionId || current.attractionId || ""
    }));
    setEditingBookingId("");
  };

  const loadDashboard = async () => {
    const [profileRes, dashboardRes] = await Promise.all([
      axios.get(`${API_BASE_URL}/profile`, { headers: authHeaders }),
      axios.get(`${API_BASE_URL}/dashboard`, { headers: authHeaders })
    ]);

    setProfile(profileRes.data);
    setStats(dashboardRes.data);
  };

  const loadCities = async () => {
    setIsLoadingCities(true);

    try {
      const res = await axios.get(`${API_BASE_URL}/my-cities`, {
        headers: authHeaders
      });

      setCities(res.data);
      setSelectedCityId((current) => {
        if (res.data.length === 0) {
          return "";
        }

        const currentExists = res.data.some((city) => city._id === current);
        return currentExists ? current : res.data[0]._id;
      });
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsLoadingCities(false);
    }
  };

  const loadFavorites = async () => {
    setIsLoadingFavorites(true);

    try {
      const res = await axios.get(`${API_BASE_URL}/favorites`, {
        headers: authHeaders
      });
      setFavorites(res.data);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsLoadingFavorites(false);
    }
  };

  const loadBookings = async () => {
    setIsLoadingBookings(true);

    try {
      const res = await axios.get(`${API_BASE_URL}/bookings`, {
        headers: authHeaders
      });
      setBookings(res.data);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setProfile(null);
      setStats(null);
      setCities([]);
      setFavorites([]);
      setBookings([]);
      return;
    }

    const bootstrap = async () => {
      try {
        setIsLoadingCities(true);
        setIsLoadingFavorites(true);
        setIsLoadingBookings(true);

        const [profileRes, dashboardRes, citiesRes, favoritesRes, bookingsRes] =
          await Promise.all([
            axios.get(`${API_BASE_URL}/profile`, {
              headers: { Authorization: token }
            }),
            axios.get(`${API_BASE_URL}/dashboard`, {
              headers: { Authorization: token }
            }),
            axios.get(`${API_BASE_URL}/my-cities`, {
              headers: { Authorization: token }
            }),
            axios.get(`${API_BASE_URL}/favorites`, {
              headers: { Authorization: token }
            }),
            axios.get(`${API_BASE_URL}/bookings`, {
              headers: { Authorization: token }
            })
          ]);

        setProfile(profileRes.data);
        setStats(dashboardRes.data);
        setCities(citiesRes.data);
        setFavorites(favoritesRes.data);
        setBookings(bookingsRes.data);
        setSelectedCityId((current) => {
          if (citiesRes.data.length === 0) {
            return "";
          }

          const currentExists = citiesRes.data.some((city) => city._id === current);
          return currentExists ? current : citiesRes.data[0]._id;
        });
      } catch (err) {
        console.log("ERROR:", err.response?.data);
        setStatusMessage(err.response?.data || err.message);
      } finally {
        setIsLoadingCities(false);
        setIsLoadingFavorites(false);
        setIsLoadingBookings(false);
      }
    };

    bootstrap();
  }, [token]);

  useEffect(() => {
    if (!selectedCityId || !token) {
      setAttractions([]);
      setSelectedAttractionId("");
      return;
    }

    const loadAttractions = async () => {
      setIsLoadingAttractions(true);

      try {
        const res = await axios.get(`${API_BASE_URL}/cities/${selectedCityId}/attractions`, {
          headers: { Authorization: token }
        });

        setAttractions(res.data);
        setSelectedAttractionId((current) => {
          if (res.data.length === 0) {
            return "";
          }

          const currentExists = res.data.some((item) => item._id === current);
          return currentExists ? current : res.data[0]._id;
        });
      } catch (err) {
        console.log("ERROR:", err.response?.data);
        setStatusMessage(err.response?.data || err.message);
      } finally {
        setIsLoadingAttractions(false);
      }
    };

    loadAttractions();
  }, [selectedCityId, token]);

  useEffect(() => {
    if (!selectedAttractionId || !token) {
      setReviews([]);
      setPhotos([]);
      return;
    }

    const loadCommunity = async () => {
      setIsLoadingReviews(true);
      setIsLoadingPhotos(true);

      try {
        const [reviewsRes, photosRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/attractions/${selectedAttractionId}/reviews`, {
            headers: { Authorization: token }
          }),
          axios.get(`${API_BASE_URL}/attractions/${selectedAttractionId}/photos`, {
            headers: { Authorization: token }
          })
        ]);

        setReviews(reviewsRes.data);
        setPhotos(photosRes.data);
      } catch (err) {
        console.log("ERROR:", err.response?.data);
        setStatusMessage(err.response?.data || err.message);
      } finally {
        setIsLoadingReviews(false);
        setIsLoadingPhotos(false);
      }
    };

    loadCommunity();
  }, [selectedAttractionId, token]);

  useEffect(() => {
    if (!selectedCity?.latitude || !selectedCity?.longitude) {
      setWeather(null);
      return;
    }

    const loadWeather = async () => {
      setIsLoadingWeather(true);

      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.latitude}&longitude=${selectedCity.longitude}&current=temperature_2m,wind_speed_10m`
        );
        const data = await res.json();
        setWeather(data.current || null);
      } catch (err) {
        setWeather(null);
      } finally {
        setIsLoadingWeather(false);
      }
    };

    loadWeather();
  }, [selectedCity]);

  useEffect(() => {
    setBookingForm((current) => ({
      ...current,
      attractionId: current.attractionId || selectedAttractionId || ""
    }));
  }, [selectedAttractionId]);

  const refreshSummaryData = async () => {
    await Promise.all([loadDashboard(), loadFavorites(), loadBookings()]);
  };

  const register = async () => {
    setIsSubmitting(true);
    setStatusMessage("");

    try {
      const res = await axios.post(`${API_BASE_URL}/register`, {
        name,
        email,
        password
      });

      setMode("login");
      setPassword("");
      setStatusMessage(res.data);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const login = async () => {
    setIsSubmitting(true);
    setStatusMessage("");

    try {
      const res = await axios.post(`${API_BASE_URL}/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setStatusMessage(res.data.message);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setSelectedCityId("");
    setSelectedAttractionId("");
    resetAuthForm();
    resetCityForm();
    resetAttractionForm();
    resetReviewForm();
    resetPhotoForm();
    resetBookingForm();
    setStatusMessage("Logged out successfully ✅");
  };

  const saveCity = async () => {
    setIsSubmitting(true);
    setStatusMessage("");

    const payload = {
      ...cityForm,
      latitude: cityForm.latitude === "" ? "" : Number(cityForm.latitude),
      longitude: cityForm.longitude === "" ? "" : Number(cityForm.longitude)
    };

    try {
      if (editingCityId) {
        await axios.put(`${API_BASE_URL}/update-city/${editingCityId}`, payload, {
          headers: authHeaders
        });
        setStatusMessage("City Updated Successfully ✅");
      } else {
        await axios.post(`${API_BASE_URL}/add-city`, payload, {
          headers: authHeaders
        });
        setStatusMessage("City Added Successfully ✅");
      }

      resetCityForm();
      await Promise.all([loadCities(), loadDashboard()]);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditingCity = (city) => {
    setEditingCityId(city._id);
    setCityForm({
      name: city.name || "",
      country: city.country || "",
      description: city.description || "",
      bestTimeToVisit: city.bestTimeToVisit || "",
      latitude: city.latitude ?? "",
      longitude: city.longitude ?? ""
    });
  };

  const deleteCity = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/delete-city/${id}`, {
        headers: authHeaders
      });

      if (editingCityId === id) {
        resetCityForm();
      }

      setStatusMessage("City Deleted Successfully ✅");
      await Promise.all([loadCities(), refreshSummaryData()]);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    }
  };

  const saveAttraction = async () => {
    if (!selectedCityId) {
      setStatusMessage("Select a City before adding attractions ❌");
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("");

    try {
      if (editingAttractionId) {
        await axios.put(`${API_BASE_URL}/attractions/${editingAttractionId}`, attractionForm, {
          headers: authHeaders
        });
        setStatusMessage("Attraction updated successfully ✅");
      } else {
        await axios.post(
          `${API_BASE_URL}/cities/${selectedCityId}/attractions`,
          attractionForm,
          { headers: authHeaders }
        );
        setStatusMessage("Attraction added successfully ✅");
      }

      resetAttractionForm();
      await Promise.all([
        axios.get(`${API_BASE_URL}/cities/${selectedCityId}/attractions`, {
          headers: authHeaders
        }).then((res) => setAttractions(res.data)),
        loadDashboard()
      ]);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditingAttraction = (attraction) => {
    setEditingAttractionId(attraction._id);
    setAttractionForm({
      name: attraction.name || "",
      category: attraction.category || "",
      location: attraction.location || "",
      description: attraction.description || "",
      timings: attraction.timings || "",
      ticketPrice: attraction.ticketPrice || "",
      mapUrl: attraction.mapUrl || ""
    });
  };

  const deleteAttraction = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/attractions/${id}`, {
        headers: authHeaders
      });

      if (editingAttractionId === id) {
        resetAttractionForm();
      }

      setStatusMessage("Attraction deleted successfully ✅");
      await Promise.all([
        loadFavorites(),
        loadBookings(),
        loadDashboard(),
        axios.get(`${API_BASE_URL}/cities/${selectedCityId}/attractions`, {
          headers: authHeaders
        }).then((res) => setAttractions(res.data))
      ]);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    }
  };

  const saveReview = async () => {
    if (!selectedAttractionId) {
      setStatusMessage("Select an attraction before adding reviews ❌");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment
      };

      if (editingReviewId) {
        await axios.put(`${API_BASE_URL}/reviews/${editingReviewId}`, payload, {
          headers: authHeaders
        });
      } else {
        await axios.post(`${API_BASE_URL}/attractions/${selectedAttractionId}/reviews`, payload, {
          headers: authHeaders
        });
      }

      resetReviewForm();
      setStatusMessage("Review saved successfully ✅");
      await Promise.all([
        axios.get(`${API_BASE_URL}/attractions/${selectedAttractionId}/reviews`, {
          headers: authHeaders
        }).then((res) => setReviews(res.data)),
        loadDashboard()
      ]);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditingReview = (review) => {
    setEditingReviewId(review._id);
    setReviewForm({
      rating: String(review.rating),
      comment: review.comment || ""
    });
  };

  const deleteReview = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/reviews/${id}`, {
        headers: authHeaders
      });
      setStatusMessage("Review deleted successfully ✅");

      if (editingReviewId === id) {
        resetReviewForm();
      }

      await Promise.all([
        axios.get(`${API_BASE_URL}/attractions/${selectedAttractionId}/reviews`, {
          headers: authHeaders
        }).then((res) => setReviews(res.data)),
        loadDashboard()
      ]);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    }
  };

  const savePhoto = async () => {
    if (!selectedAttractionId) {
      setStatusMessage("Select an attraction before adding photos ❌");
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingPhotoId) {
        await axios.put(`${API_BASE_URL}/photos/${editingPhotoId}`, photoForm, {
          headers: authHeaders
        });
      } else {
        await axios.post(`${API_BASE_URL}/attractions/${selectedAttractionId}/photos`, photoForm, {
          headers: authHeaders
        });
      }

      resetPhotoForm();
      setStatusMessage("Photo saved successfully ✅");
      await axios.get(`${API_BASE_URL}/attractions/${selectedAttractionId}/photos`, {
        headers: authHeaders
      }).then((res) => setPhotos(res.data));
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || `${err.message}${err.code ? ` (${err.code})` : ""}`);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditingPhoto = (photo) => {
    setEditingPhotoId(photo._id);
    setPhotoForm({
      imageUrl: photo.imageUrl || "",
      caption: photo.caption || ""
    });
  };

  const deletePhoto = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/photos/${id}`, {
        headers: authHeaders
      });
      setStatusMessage("Photo deleted successfully ✅");

      if (editingPhotoId === id) {
        resetPhotoForm();
      }

      await axios.get(`${API_BASE_URL}/attractions/${selectedAttractionId}/photos`, {
        headers: authHeaders
      }).then((res) => setPhotos(res.data));
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || err.message);
      setStatusMessage(err.response?.data || err.message);
    }
  };

  const toggleFavorite = async (attractionId) => {
    try {
      if (favoriteIds.has(attractionId)) {
        await axios.delete(`${API_BASE_URL}/favorites/${attractionId}`, {
          headers: authHeaders
        });
        setStatusMessage("Favorite removed successfully ✅");
      } else {
        await axios.post(`${API_BASE_URL}/favorites/${attractionId}`, {}, {
          headers: authHeaders
        });
        setStatusMessage("Place saved to favorites ✅");
      }

      await refreshSummaryData();
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || err.message);
      setStatusMessage(err.response?.data || err.message);
    }
  };

  const saveBooking = async () => {
    if (!bookingForm.attractionId) {
      setStatusMessage("Select an attraction for the booking ❌");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...bookingForm,
        travelers: Number(bookingForm.travelers)
      };

      if (editingBookingId) {
        await axios.put(`${API_BASE_URL}/bookings/${editingBookingId}`, payload, {
          headers: authHeaders
        });
        setStatusMessage("Booking updated successfully ✅");
      } else {
        await axios.post(`${API_BASE_URL}/bookings`, payload, {
          headers: authHeaders
        });
        setStatusMessage("Booking created successfully ✅");
      }

      resetBookingForm();
      await refreshSummaryData();
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || err.message);
      setStatusMessage(err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditingBooking = (booking) => {
    setEditingBookingId(booking._id);
    setBookingForm({
      attractionId: booking.attractionId?._id || "",
      visitDate: booking.visitDate || "",
      travelers: booking.travelers || 1,
      notes: booking.notes || "",
      status: booking.status || "Planned"
    });
  };

  const deleteBooking = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/bookings/${id}`, {
        headers: authHeaders
      });

      if (editingBookingId === id) {
        resetBookingForm();
      }

      setStatusMessage("Booking deleted successfully ✅");
      await refreshSummaryData();
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      alert(err.response?.data || err.message);
      setStatusMessage(err.response?.data || err.message);
    }
  };

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="hero-copy-block">
          <p className="eyebrow">Urban Explorer Application</p>
          <h1>CityExplorer</h1>
          <p className="hero-copy">
            Keep your cities, places, notes, weather, and bookings together so trip
            planning feels organized instead of scattered.
          </p>

          <div className="hero-points">
            {dashboardPulse.map((point) => (
              <span key={point}>{point}</span>
            ))}
          </div>
        </div>

        <aside className="hero-sidecard">
          <p className="eyebrow">{token ? "Live Planner Snapshot" : "What This App Does"}</p>
          <h3>
            {token
              ? "Your trip command center is ready"
              : "Plan a trip without jumping between pages"}
          </h3>
          <p>
            {token
              ? `Track cities, spot standout places, and turn saved ideas into actual itineraries for ${profile?.name || "your next journey"}.`
              : "Build your own city guide, collect attraction details, save favorites, and turn ideas into real visit plans."}
          </p>
          {token ? (
            <div className="hero-metrics">
              <div>
                <span>Active cities</span>
                <strong>{stats?.citiesCount ?? cities.length}</strong>
              </div>
              <div>
                <span>Saved places</span>
                <strong>{stats?.favoritesCount ?? favorites.length}</strong>
              </div>
              <div>
                <span>Trip progress</span>
                <strong>{bookingProgress}%</strong>
              </div>
            </div>
          ) : (
            <ul>
              <li>Organize cities and landmarks in one workspace</li>
              <li>Store reviews, gallery links, prices, timings, and maps</li>
              <li>Track favorite places and upcoming bookings</li>
            </ul>
          )}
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
                <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
                <p className="section-copy">
                  {mode === "login"
                    ? "Sign in to open your travel planner."
                    : "Create a traveler profile and start building your city guide."}
                </p>

                {mode === "register" && (
                  <input
                    className="text-input"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                )}

                <input
                  className="text-input"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <input
                  className="text-input"
                  placeholder="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                <article className="showcase-card accent-card">
                  <p className="eyebrow">One place for planning</p>
                  <h3>Less tab switching, less forgotten details</h3>
                  <p>
                    Save places, compare them, and turn them into actual bookings
                    without bouncing between different tools.
                  </p>
                </article>
                <article className="showcase-card">
                  <span className="showcase-stat">Live weather</span>
                  <p>Check the current conditions once a city has coordinates.</p>
                </article>
                <article className="showcase-card">
                  <span className="showcase-stat">Reviews and photos</span>
                  <p>Keep notes, ratings, and image links attached to each attraction.</p>
                </article>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="dashboard-header">
              <div>
                <p className="eyebrow">Traveler Dashboard</p>
                <h2>{profile?.name ? `${profile.name}'s Planner` : "My Planner"}</h2>
              </div>

              <button className="secondary-button" onClick={logout} type="button">
                Logout
              </button>
            </div>

            {stats && (
              <div className="stats-grid">
                <article className="stat-card">
                  <span>Cities</span>
                  <strong>{stats.citiesCount}</strong>
                </article>
                <article className="stat-card">
                  <span>Attractions</span>
                  <strong>{stats.attractionsCount}</strong>
                </article>
                <article className="stat-card">
                  <span>Reviews</span>
                  <strong>{stats.reviewsCount}</strong>
                </article>
                <article className="stat-card">
                  <span>Favorites</span>
                  <strong>{stats.favoritesCount}</strong>
                </article>
                <article className="stat-card">
                  <span>Bookings</span>
                  <strong>{stats.bookingsCount}</strong>
                </article>
              </div>
            )}

            <section className="overview-grid">
              <article className="overview-card spotlight-card">
                <div className="overview-copy">
                  <p className="eyebrow">Spotlight City</p>
                  <h3>{featuredCity?.name || "Start with your first destination"}</h3>
                  <p>
                    {featuredCity?.description ||
                      "Add a city to start organizing attractions, notes, and bookings."}
                  </p>
                </div>
                <div className="overview-badge">
                  <span>{getCityInitials(featuredCity?.name)}</span>
                  <small>{featuredCity?.country || "City guide"}</small>
                </div>
              </article>

              <article className="overview-card digest-card">
                <p className="eyebrow">Trip Pulse</p>
                <h3>{upcomingBooking ? formatVisitDate(upcomingBooking.visitDate) : "No visit scheduled"}</h3>
                <p>
                  {upcomingBooking
                    ? `${upcomingBooking.attractionId?.name || "Upcoming stop"} is the next place on your plan.`
                    : "Create a booking when you are ready to turn saved places into a real plan."}
                </p>
                <div className="digest-row">
                  <span>Visited</span>
                  <strong>{visitedCount}</strong>
                </div>
                <div className="digest-row">
                  <span>Top themes</span>
                  <strong>{topCategories.length ? topCategories.join(" / ") : "To be discovered"}</strong>
                </div>
              </article>

              <article className="overview-card quote-card">
                <p className="eyebrow">Community Voice</p>
                <h3>{averageRating ? `${averageRating}/5 average rating` : "Start collecting reviews"}</h3>
                <p>
                  {latestReview?.comment ||
                    "Reviews make it easier to judge a place before you decide to visit."}
                </p>
              </article>
            </section>

            <div className="dashboard-grid">
              <div className="form-card">
                <div className="section-heading">
                  <p className="eyebrow">Build Your Map</p>
                  <h3>{editingCityId ? "Edit city" : "Add a city"}</h3>
                </div>
                <input
                  className="text-input"
                  placeholder="City name"
                  value={cityForm.name}
                  onChange={(e) => setCityForm({ ...cityForm, name: e.target.value })}
                />
                <input
                  className="text-input"
                  placeholder="Country"
                  value={cityForm.country}
                  onChange={(e) => setCityForm({ ...cityForm, country: e.target.value })}
                />
                <textarea
                  className="text-input text-area"
                  placeholder="City description"
                  value={cityForm.description}
                  onChange={(e) => setCityForm({ ...cityForm, description: e.target.value })}
                />
                <input
                  className="text-input"
                  placeholder="Best time to visit"
                  value={cityForm.bestTimeToVisit}
                  onChange={(e) => setCityForm({ ...cityForm, bestTimeToVisit: e.target.value })}
                />
                <div className="two-column">
                  <input
                    className="text-input"
                    placeholder="Latitude"
                    type="number"
                    value={cityForm.latitude}
                    onChange={(e) => setCityForm({ ...cityForm, latitude: e.target.value })}
                  />
                  <input
                    className="text-input"
                    placeholder="Longitude"
                    type="number"
                    value={cityForm.longitude}
                    onChange={(e) => setCityForm({ ...cityForm, longitude: e.target.value })}
                  />
                </div>
                <button className="primary-button" onClick={saveCity} type="button" disabled={isSubmitting}>
                  {editingCityId ? "Update city" : "Add city"}
                </button>
                {editingCityId && (
                  <button className="ghost-button" onClick={resetCityForm} type="button">
                    Cancel edit
                  </button>
                )}
              </div>

              <div className="list-card">
                <div className="list-header">
                  <h3>Saved cities</h3>
                  <button className="ghost-button" onClick={loadCities} type="button">
                    Refresh
                  </button>
                </div>

                {isLoadingCities ? (
                  <p className="empty-state">Loading cities...</p>
                ) : cities.length === 0 ? (
                  <p className="empty-state">No cities yet. Add your first destination.</p>
                ) : (
                  <div className="city-list">
                    {cities.map((city) => (
                      <article
                        className={`city-item ${selectedCityId === city._id ? "selected-card" : ""}`}
                        key={city._id}
                      >
                        <div>
                          <h4>{city.name}</h4>
                          <p>{city.country}</p>
                          {city.bestTimeToVisit && <p>Best time: {city.bestTimeToVisit}</p>}
                        </div>

                        <div className="city-actions">
                          <button
                            className="ghost-button"
                            onClick={() => setSelectedCityId(city._id)}
                            type="button"
                          >
                            Open
                          </button>
                          <button
                            className="ghost-button"
                            onClick={() => startEditingCity(city)}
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
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {selectedCity && (
              <div className="list-card">
                <div className="list-header">
                  <div>
                    <p className="eyebrow">City Details</p>
                    <h3>{selectedCity.name}</h3>
                  </div>
                  {selectedCity.latitude && selectedCity.longitude && (
                    <a
                      className="secondary-link"
                      href={`https://www.google.com/maps?q=${selectedCity.latitude},${selectedCity.longitude}`}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Open map
                    </a>
                  )}
                </div>
                <p className="section-copy">{selectedCity.description || "No description added yet."}</p>
                <div className="detail-rail">
                  <article className="rail-card">
                    <span>Current focus</span>
                    <strong>{selectedCity.country || "Country pending"}</strong>
                  </article>
                  <article className="rail-card">
                    <span>Places in city</span>
                    <strong>{attractions.length}</strong>
                  </article>
                  <article className="rail-card">
                    <span>Saved overall</span>
                    <strong>{favorites.length}</strong>
                  </article>
                </div>
                <div className="detail-grid">
                  <div>
                    <strong>Best time</strong>
                    <p>{selectedCity.bestTimeToVisit || "Not specified"}</p>
                  </div>
                  <div>
                    <strong>Coordinates</strong>
                    <p>
                      {selectedCity.latitude && selectedCity.longitude
                        ? `${selectedCity.latitude}, ${selectedCity.longitude}`
                        : "Not specified"}
                    </p>
                  </div>
                  <div>
                    <strong>Weather</strong>
                    <p>
                      {isLoadingWeather
                        ? "Loading..."
                        : weather
                          ? `${weather.temperature_2m}°C, wind ${weather.wind_speed_10m} km/h`
                          : "Add coordinates to see live weather"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="attractions-panel">
              <div className="dashboard-header">
                <div>
                  <p className="eyebrow">Explore Attractions</p>
                  <h2>Attractions</h2>
                </div>
                <select
                  className="text-input city-select"
                  value={selectedCityId}
                  onChange={(e) => {
                    setSelectedCityId(e.target.value);
                    resetAttractionForm();
                  }}
                >
                  <option value="">Select city</option>
                  {cities.map((city) => (
                    <option key={city._id} value={city._id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="dashboard-grid attraction-grid">
                <div className="form-card">
                  <div className="section-heading">
                    <p className="eyebrow">Curate Experiences</p>
                    <h3>{editingAttractionId ? "Edit attraction" : "Add attraction"}</h3>
                  </div>
                  <input
                    className="text-input"
                    placeholder="Attraction name"
                    value={attractionForm.name}
                    onChange={(e) => setAttractionForm({ ...attractionForm, name: e.target.value })}
                  />
                  <input
                    className="text-input"
                    placeholder="Category"
                    value={attractionForm.category}
                    onChange={(e) => setAttractionForm({ ...attractionForm, category: e.target.value })}
                  />
                  <input
                    className="text-input"
                    placeholder="Location"
                    value={attractionForm.location}
                    onChange={(e) => setAttractionForm({ ...attractionForm, location: e.target.value })}
                  />
                  <input
                    className="text-input"
                    placeholder="Timings"
                    value={attractionForm.timings}
                    onChange={(e) => setAttractionForm({ ...attractionForm, timings: e.target.value })}
                  />
                  <input
                    className="text-input"
                    placeholder="Ticket price"
                    value={attractionForm.ticketPrice}
                    onChange={(e) => setAttractionForm({ ...attractionForm, ticketPrice: e.target.value })}
                  />
                  <input
                    className="text-input"
                    placeholder="Map URL"
                    value={attractionForm.mapUrl}
                    onChange={(e) => setAttractionForm({ ...attractionForm, mapUrl: e.target.value })}
                  />
                  <textarea
                    className="text-input text-area"
                    placeholder="Description"
                    value={attractionForm.description}
                    onChange={(e) => setAttractionForm({ ...attractionForm, description: e.target.value })}
                  />
                  <button className="primary-button" onClick={saveAttraction} type="button" disabled={isSubmitting}>
                    {editingAttractionId ? "Update attraction" : "Add attraction"}
                  </button>
                  {editingAttractionId && (
                    <button className="ghost-button" onClick={resetAttractionForm} type="button">
                      Cancel edit
                    </button>
                  )}
                </div>

                <div className="list-card">
                  <div className="filter-row">
                    <input
                      className="text-input"
                      placeholder="Search attractions"
                      value={attractionSearch}
                      onChange={(e) => setAttractionSearch(e.target.value)}
                    />
                    <select
                      className="text-input"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                      {categoryOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isLoadingAttractions ? (
                    <p className="empty-state">Loading attractions...</p>
                  ) : filteredAttractions.length === 0 ? (
                    <p className="empty-state">No attractions match the current filters.</p>
                  ) : (
                    <div className="city-list">
                      {filteredAttractions.map((attraction) => (
                        <article
                          className={`city-item attraction-item ${selectedAttractionId === attraction._id ? "selected-card" : ""}`}
                          key={attraction._id}
                        >
                          <div>
                            <h4>{attraction.name}</h4>
                            <p>{[attraction.category, attraction.location].filter(Boolean).join(" • ")}</p>
                            {attraction.ticketPrice && <p>Ticket: {attraction.ticketPrice}</p>}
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
                              className="ghost-button"
                              onClick={() => startEditingAttraction(attraction)}
                              type="button"
                            >
                              Edit
                            </button>
                            <button
                              className="ghost-button"
                              onClick={() => toggleFavorite(attraction._id)}
                              type="button"
                            >
                              {favoriteIds.has(attraction._id) ? "Unsave" : "Save"}
                            </button>
                            <button
                              className="danger-button"
                              onClick={() => deleteAttraction(attraction._id)}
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
              </div>
            </div>

            {selectedAttraction && (
              <div className="list-card">
                <div className="list-header">
                  <div>
                    <p className="eyebrow">Place Details</p>
                    <h3>{selectedAttraction.name}</h3>
                  </div>
                  <div className="city-actions">
                    <button
                      className="ghost-button"
                      onClick={() => toggleFavorite(selectedAttraction._id)}
                      type="button"
                    >
                      {favoriteIds.has(selectedAttraction._id) ? "Remove favorite" : "Save place"}
                    </button>
                    {selectedAttraction.mapUrl && (
                      <a
                        className="secondary-link"
                        href={selectedAttraction.mapUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Open map
                      </a>
                    )}
                  </div>
                </div>
                <p className="section-copy">
                  {selectedAttraction.description || "No description added yet."}
                </p>
                <div className="detail-rail">
                  <article className="rail-card">
                    <span>Location</span>
                    <strong>{selectedAttraction.location || "To be added"}</strong>
                  </article>
                  <article className="rail-card">
                    <span>Favorite status</span>
                    <strong>{favoriteIds.has(selectedAttraction._id) ? "Saved" : "Not saved"}</strong>
                  </article>
                  <article className="rail-card">
                    <span>Gallery items</span>
                    <strong>{photos.length}</strong>
                  </article>
                </div>
                <div className="detail-grid">
                  <div>
                    <strong>Category</strong>
                    <p>{selectedAttraction.category || "Not specified"}</p>
                  </div>
                  <div>
                    <strong>Timings</strong>
                    <p>{selectedAttraction.timings || "Not specified"}</p>
                  </div>
                  <div>
                    <strong>Ticket price</strong>
                    <p>{selectedAttraction.ticketPrice || "Not specified"}</p>
                  </div>
                  <div>
                    <strong>Rating</strong>
                    <p>{averageRating ? `${averageRating}/5` : "No reviews yet"}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="community-grid">
              <div className="form-card">
                <div className="section-heading">
                  <p className="eyebrow">Traveler Notes</p>
                  <h3>{editingReviewId ? "Edit review" : "Add review"}</h3>
                </div>
                <select
                  className="text-input"
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                >
                  <option value="5">5 stars</option>
                  <option value="4">4 stars</option>
                  <option value="3">3 stars</option>
                  <option value="2">2 stars</option>
                  <option value="1">1 star</option>
                </select>
                <textarea
                  className="text-input text-area"
                  placeholder="Review comment"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                />
                <button className="primary-button" onClick={saveReview} type="button" disabled={isSubmitting}>
                  {editingReviewId ? "Update review" : "Add review"}
                </button>
                {editingReviewId && (
                  <button className="ghost-button" onClick={resetReviewForm} type="button">
                    Cancel edit
                  </button>
                )}
              </div>

              <div className="form-card">
                <div className="section-heading">
                  <p className="eyebrow">Visual Memory</p>
                  <h3>{editingPhotoId ? "Edit photo" : "Add photo link"}</h3>
                </div>
                <input
                  className="text-input"
                  placeholder="Image URL"
                  value={photoForm.imageUrl}
                  onChange={(e) => setPhotoForm({ ...photoForm, imageUrl: e.target.value })}
                />
                <textarea
                  className="text-input text-area"
                  placeholder="Caption"
                  value={photoForm.caption}
                  onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                />
                <button className="primary-button" onClick={savePhoto} type="button" disabled={isSubmitting}>
                  {editingPhotoId ? "Update photo" : "Add photo"}
                </button>
                {editingPhotoId && (
                  <button className="ghost-button" onClick={resetPhotoForm} type="button">
                    Cancel edit
                  </button>
                )}
              </div>
            </div>

            <div className="community-grid">
              <div className="list-card">
                <div className="list-header">
                  <h3>Traveler reviews</h3>
                  <span>{isLoadingReviews ? "Loading..." : `${reviews.length} total`}</span>
                </div>
                {reviews.length === 0 ? (
                  <p className="empty-state">No reviews yet.</p>
                ) : (
                  <div className="city-list">
                    {reviews.map((review) => (
                      <article className="city-item attraction-item" key={review._id}>
                        <div>
                          <h4>{review.rating}/5 stars</h4>
                          <p>{review.comment || "No comment provided."}</p>
                        </div>
                        <div className="city-actions">
                          <button
                            className="ghost-button"
                            onClick={() => startEditingReview(review)}
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            className="danger-button"
                            onClick={() => deleteReview(review._id)}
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

              <div className="list-card">
                <div className="list-header">
                  <h3>Photo gallery</h3>
                  <span>{isLoadingPhotos ? "Loading..." : `${photos.length} items`}</span>
                </div>
                {photos.length === 0 ? (
                  <p className="empty-state">No gallery items yet.</p>
                ) : (
                  <div className="photo-grid">
                    {photos.map((photo) => (
                      <article className="photo-card" key={photo._id}>
                        <img
                          alt={photo.caption || "Attraction"}
                          className="photo-preview"
                          src={photo.imageUrl}
                        />
                        <div className="photo-copy">
                          <p>{photo.caption || "Untitled photo"}</p>
                          <div className="city-actions">
                            <button
                              className="ghost-button"
                              onClick={() => startEditingPhoto(photo)}
                              type="button"
                            >
                              Edit
                            </button>
                            <button
                              className="danger-button"
                              onClick={() => deletePhoto(photo._id)}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="community-grid">
              <div className="list-card">
                <div className="list-header">
                  <h3>Saved favorites</h3>
                  <span>{isLoadingFavorites ? "Loading..." : `${favorites.length} saved`}</span>
                </div>
                {favorites.length === 0 ? (
                  <p className="empty-state">No saved places yet.</p>
                ) : (
                  <div className="city-list">
                    {favorites.map((favorite) => (
                      <article className="city-item attraction-item" key={favorite._id}>
                        <div>
                          <h4>{favorite.attractionId?.name || "Place removed"}</h4>
                          <p>{favorite.attractionId?.location || "Location unavailable"}</p>
                        </div>
                        {favorite.attractionId && (
                          <button
                            className="danger-button"
                            onClick={() => toggleFavorite(favorite.attractionId._id)}
                            type="button"
                          >
                            Remove
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-card">
                <div className="section-heading">
                  <p className="eyebrow">Itinerary Builder</p>
                  <h3>{editingBookingId ? "Edit booking" : "Plan a visit"}</h3>
                </div>
                <select
                  className="text-input"
                  value={bookingForm.attractionId}
                  onChange={(e) => setBookingForm({ ...bookingForm, attractionId: e.target.value })}
                >
                  <option value="">Select attraction</option>
                  {attractions.map((attraction) => (
                    <option key={attraction._id} value={attraction._id}>
                      {attraction.name}
                    </option>
                  ))}
                </select>
                <input
                  className="text-input"
                  type="date"
                  value={bookingForm.visitDate}
                  onChange={(e) => setBookingForm({ ...bookingForm, visitDate: e.target.value })}
                />
                <input
                  className="text-input"
                  type="number"
                  min="1"
                  value={bookingForm.travelers}
                  onChange={(e) => setBookingForm({ ...bookingForm, travelers: e.target.value })}
                />
                <select
                  className="text-input"
                  value={bookingForm.status}
                  onChange={(e) => setBookingForm({ ...bookingForm, status: e.target.value })}
                >
                  <option value="Planned">Planned</option>
                  <option value="Booked">Booked</option>
                  <option value="Visited">Visited</option>
                </select>
                <textarea
                  className="text-input text-area"
                  placeholder="Notes"
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                />
                <button className="primary-button" onClick={saveBooking} type="button" disabled={isSubmitting}>
                  {editingBookingId ? "Update booking" : "Create booking"}
                </button>
                {editingBookingId && (
                  <button className="ghost-button" onClick={resetBookingForm} type="button">
                    Cancel edit
                  </button>
                )}
              </div>
            </div>

            <div className="list-card">
              <div className="list-header">
                <h3>My bookings</h3>
                <span>{isLoadingBookings ? "Loading..." : `${bookings.length} planned`}</span>
              </div>
              {bookings.length === 0 ? (
                <p className="empty-state">No bookings planned yet.</p>
              ) : (
                <div className="city-list">
                  {bookings.map((booking) => (
                    <article className="city-item attraction-item" key={booking._id}>
                      <div>
                        <h4>{booking.attractionId?.name || "Place removed"}</h4>
                        <p>
                          {formatVisitDate(booking.visitDate)} • {booking.travelers} traveler(s) • {booking.status}
                        </p>
                        {booking.notes && <p>{booking.notes}</p>}
                      </div>
                      <div className="city-actions">
                        <button
                          className="ghost-button"
                          onClick={() => startEditingBooking(booking)}
                          type="button"
                        >
                          Edit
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
