# CityExplorer

CityExplorer is a MERN-based urban travel planner for exploring cities, organizing attractions, saving favorites, planning visits, and collecting travel memories through reviews and photos.

## Features

- User registration and login with JWT authentication
- City management with country, description, best visiting time, and coordinates
- Attraction management with category, timings, ticket price, and map link
- Search and filter attractions by keyword and category
- Reviews and photo gallery links for each attraction
- Favorites system for saving interesting places
- Booking planner with visit date, travelers, notes, and status
- Dashboard summary cards for cities, attractions, reviews, favorites, and bookings
- Weather preview for cities with coordinates

## Tech Stack

- Frontend: React, Axios, CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT, bcryptjs

## Project Structure

```text
cityexplorer/
├── backend/
│   ├── frontend/        # React app
│   ├── models/          # Mongoose schemas
│   ├── server.js        # Express API
│   └── .env             # MongoDB connection string
└── README.md
```

## Database Collections

- `users`
- `cities`
- `attractions`
- `reviews`
- `photos`
- `favorites`
- `bookings`

## Setup

### 1. Start MongoDB

Make sure MongoDB is running locally.

Example connection string in `backend/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/cityExplorer
```

### 2. Start the backend

```bash
cd backend
npm install
npm start
```

Backend runs on:

```text
http://localhost:8000
```

### 3. Start the frontend

```bash
cd backend/frontend
npm install
npm start
```

Frontend runs on:

```text
http://localhost:3000
```

## Main API Routes

### Auth

- `POST /register`
- `POST /login`
- `GET /profile`

### Cities

- `GET /my-cities`
- `POST /add-city`
- `PUT /update-city/:id`
- `DELETE /delete-city/:id`

### Attractions

- `GET /cities/:cityId/attractions`
- `POST /cities/:cityId/attractions`
- `PUT /attractions/:id`
- `DELETE /attractions/:id`

### Reviews

- `GET /attractions/:attractionId/reviews`
- `POST /attractions/:attractionId/reviews`
- `PUT /reviews/:id`
- `DELETE /reviews/:id`

### Photos

- `GET /attractions/:attractionId/photos`
- `POST /attractions/:attractionId/photos`
- `PUT /photos/:id`
- `DELETE /photos/:id`

### Favorites

- `GET /favorites`
- `POST /favorites/:attractionId`
- `DELETE /favorites/:attractionId`

### Bookings

- `GET /bookings`
- `POST /bookings`
- `PUT /bookings/:id`
- `DELETE /bookings/:id`

## Notes

- Weather uses Open-Meteo when city coordinates are available.
- Maps are currently handled through stored map links and coordinate-based external map opening.
- Photos are stored as image URLs in this version.

## Submission Summary

This project demonstrates:

- Full-stack MERN development
- JWT authentication
- CRUD operations across multiple collections
- Tourism-focused data modeling
- Travel planning and community contribution features

