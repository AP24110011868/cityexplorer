# CityExplorer

CityExplorer is a full-stack travel planning project built to keep city notes, attractions, reviews, saved places, and bookings in one place.

Instead of jumping between maps, notes, and random links, the idea behind this project is to make trip planning feel more organized and easier to revisit later.

## Why I Built This

I wanted to build a travel-focused full-stack project that felt practical instead of just being another CRUD app. CityExplorer started as a way to combine a few useful ideas in one product:

- saving cities I want to explore
- storing attraction details with timing and pricing
- collecting reviews and photo references
- keeping track of planned visits

It gave me a chance to work on authentication, API design, state management, filtering, and a more presentation-focused UI in the same project.

## What The App Does

- lets users register and log in
- create and manage cities
- add attractions inside each city
- search and filter attractions
- save attractions to favorites
- add reviews and photo links
- plan visits with booking details
- show a quick weather preview for cities with coordinates

## Project Highlights

- Personal dashboard with counts for cities, attractions, reviews, favorites, and bookings
- Attraction filtering by search text and category
- Booking flow that turns saved places into a usable trip plan
- Reviews and photo references attached to individual attractions
- Cleaner frontend redesign to make the app feel more like a travel product

## Tech Stack

- Frontend: React, Axios, CSS
- Backend: Node.js, Express
- Authentication: JWT, bcryptjs
- Data storage: local JSON demo database

## Current Backend Setup

Right now the backend uses a local demo database stored in:

```text
backend/.dist/demo-db.json
```

This makes the project easy to run locally without extra setup, but it is still a demo-style persistence layer. Before production deployment, the next improvement would be moving the backend to a real hosted database such as MongoDB Atlas.

## Folder Structure

```text
cityexplorer/
├── backend/
│   ├── .dist/
│   ├── frontend/
│   ├── models/
│   ├── package.json
│   └── server.js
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

Backend:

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

Frontend:

```text
http://localhost:3000
```

If port `3000` is already in use, React will offer another port such as `3001` or `3002`.

## Scripts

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

## What I Learned

- how to structure a frontend around connected entities like cities, attractions, reviews, and bookings
- how to manage authenticated user flows across multiple screens
- how small UI changes can completely change how a project feels on GitHub
- how important it is for project documentation to match the real codebase

## What I Would Improve Next

- replace the demo JSON database with MongoDB Atlas
- move secrets fully into environment variables
- add screenshots to the README
- prepare a production-ready API base URL setup
- deploy frontend and backend

## Repository

[https://github.com/AP24110011868/cityexplorer](https://github.com/AP24110011868/cityexplorer)
