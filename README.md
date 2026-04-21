# CityExplorer

CityExplorer is a full-stack travel planner for organizing cities, attractions, reviews, saved places, and visit bookings in one workspace.

## Overview

The app is built as a React frontend with an Express backend. It supports user authentication, attraction discovery, personal trip planning, community-style reviews, and a lightweight weather preview for saved cities.

## Features

- User registration and login with JWT-based authentication
- Personal dashboard with counts for cities, attractions, reviews, favorites, and bookings
- City management with country, description, best time to visit, and map coordinates
- Attraction management with category, location, timings, ticket price, and map links
- Search and category filtering for attractions
- Reviews and photo links for each attraction
- Favorites system for saving places for later
- Booking planner with visit date, travelers, notes, and status
- Weather preview using Open-Meteo when coordinates are available

## Tech Stack

- Frontend: React, Axios, CSS
- Backend: Node.js, Express
- Authentication: JWT, bcryptjs
- Local persistence: JSON file-backed demo database

## Current Backend Note

The current backend uses a local demo database stored at `backend/.dist/demo-db.json`.

That means:

- you can run the project locally without setting up MongoDB
- data is stored on your machine inside the repo's backend output folder
- this is convenient for demos, but for production deployment you should move to a real database

## Project Structure

```text
cityexplorer/
├── backend/
│   ├── .dist/                # Local demo database
│   ├── frontend/             # React frontend
│   ├── models/               # Legacy model files kept in the project
│   ├── package.json
│   └── server.js             # Express API
├── .gitignore
└── README.md
```

## Run Locally

### 1. Start the backend

```bash
cd backend
npm install
npm start
```

Backend runs at:

```text
http://127.0.0.1:8000
```

### 2. Start the frontend

Open a second terminal:

```bash
cd backend/frontend
npm install
npm start
```

Frontend usually runs at:

```text
http://localhost:3000
```

If port `3000` is busy, React will offer another port like `3001` or `3002`.

## Available Scripts

### Backend

```bash
cd backend
npm start
npm run check
```

### Frontend

```bash
cd backend/frontend
npm start
npm test -- --watchAll=false
npm run build
```

## Main API Routes

### Auth

- `POST /register`
- `POST /login`
- `GET /profile`

### Dashboard

- `GET /dashboard`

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

## Suggested Next Steps Before Deployment

- Add screenshots to the README
- Replace the demo JSON database with MongoDB Atlas or another hosted database
- Move secrets like the JWT secret to environment variables
- Add a production API base URL configuration for the frontend
- Deploy the frontend and backend separately

## GitHub Repository

Repository:

[https://github.com/AP24110011868/cityexplorer](https://github.com/AP24110011868/cityexplorer)
