# ExpertBook – Real-Time Expert Session Booking System

A full-stack application for booking expert sessions with real-time slot updates.

## Tech Stack
- **Frontend**: React (Web)
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Real-time**: Socket.io

---

## Project Structure

```
expert-booking/
├── backend/
│   ├── controllers/
│   │   ├── expertController.js
│   │   └── bookingController.js
│   ├── models/
│   │   ├── Expert.js
│   │   └── Booking.js
│   ├── routes/
│   │   ├── expertRoutes.js
│   │   └── bookingRoutes.js
│   ├── server.js
│   ├── seed.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Navbar.js
    │   ├── hooks/
    │   │   └── useSocket.js
    │   ├── pages/
    │   │   ├── ExpertListing.js
    │   │   ├── ExpertDetail.js
    │   │   ├── BookingForm.js
    │   │   └── MyBookings.js
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.css
    │   └── index.js
    ├── .env
    └── package.json
```

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB running locally (or MongoDB Atlas connection string)

### 1. Backend Setup

```bash
cd backend
npm install

# Edit .env file:
# MONGODB_URI=mongodb://localhost:27017/expert-booking
# PORT=5000
# CLIENT_URL=http://localhost:3000

# Seed the database with sample experts
npm run seed

# Start the backend
npm run dev
```

The backend runs on **http://localhost:5000**

### 2. Frontend Setup

```bash
cd frontend
npm install

# Edit .env if needed:
# REACT_APP_API_URL=http://localhost:5000/api
# REACT_APP_SOCKET_URL=http://localhost:5000

npm start
```

The frontend runs on **http://localhost:3000**

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/experts` | List experts (pagination + filter) |
| GET | `/api/experts/:id` | Get expert details with slots |
| POST | `/api/bookings` | Create a booking |
| PATCH | `/api/bookings/:id/status` | Update booking status |
| GET | `/api/bookings?email=` | Get bookings by email |

### Query Parameters for GET /api/experts
- `page` – page number (default: 1)
- `limit` – results per page (default: 6)
- `search` – name search (case-insensitive)
- `category` – filter by category

---

## Key Features

### ✅ Double Booking Prevention
Uses MongoDB transactions + compound unique index on `(expertId, date, timeSlot)` to prevent race conditions.

### ✅ Real-Time Updates
Socket.io emits `slot-booked` events to all users viewing the same expert's detail page.

### ✅ Validation
- Frontend: client-side field validation before submit
- Backend: express-validator middleware on booking route

---

## Environment Variables

### Backend `.env`
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expert-booking
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### Frontend `.env`
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```
