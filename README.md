# EventHub

An online event management and registration platform. Organizations can create and publish events; participants can browse, register, and look up their registrations. An admin dashboard provides participant management and CSV export.

**Stack:** React 19 + Vite + Tailwind CSS (client) · Node.js + Express + PostgreSQL (server) · JWT authentication

---

## Repository layout

```
EventHub/
├── server/                        # Express REST API
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # PostgreSQL pool
│   │   │   └── schema.sql         # DB schema + seed (run once)
│   │   ├── controllers/
│   │   │   ├── adminController.js # Admin CRUD, CSV export
│   │   │   └── eventController.js # Public event & registration logic
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verification
│   │   │   ├── errorHandler.js    # Central error handler
│   │   │   └── validate.js        # Request body validation
│   │   ├── routes/
│   │   │   ├── adminRoutes.js     # /api/admin/*
│   │   │   └── eventRoutes.js     # /api/events/*
│   │   ├── utils/
│   │   │   └── generateRegCode.js # Unique registration ID generator
│   │   └── server.js              # Express entry point
│   ├── tests/
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
├── client/                        # React + Vite SPA
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Alert.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── CapacityBar.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Spinner.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Admin session via React context
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── BrowseEvents.jsx
│   │   │   ├── EventDetails.jsx   # Registration form
│   │   │   ├── EventForm.jsx      # Create / edit event
│   │   │   ├── LookupRegistration.jsx
│   │   │   └── ParticipantList.jsx
│   │   ├── services/
│   │   │   └── api.js             # Typed fetch wrapper
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── README.md
```

---

## Features

| Area | Functionality |
|------|--------------|
| Public | Browse upcoming events with search and open-only filter |
| Public | View event details with live capacity bar |
| Public | Register for an event (name, email, optional phone) |
| Public | Receive a unique Registration ID (e.g. `EVT-2026-84A2`) |
| Public | Look up registrations by Registration ID or email |
| Admin | Secure login with JWT (bcrypt-hashed passwords) |
| Admin | Create, edit, and delete events |
| Admin | View participant list with search |
| Admin | Export participant list as CSV |
| System | Duplicate-registration prevention (unique email per event) |
| System | Overbooking prevention (row-level DB lock) |
| System | Responsive UI, form validation, error handling |

---

## Prerequisites

- Node.js >= 18
- PostgreSQL >= 14

---

## Getting started

### 1. Clone

```bash
git clone <repo-url>
cd EventHub
```

### 2. Database

Create the database and run the schema:

```bash
psql -U postgres -c "CREATE DATABASE eventhub_db;"
psql -U postgres -d eventhub_db -f server/src/config/schema.sql
```

This creates the `admins`, `events`, and `registrations` tables and seeds a default admin.

### 3. Server

```bash
cd server
cp .env.example .env      # fill in DB credentials and a JWT secret
npm install
npm run dev               # starts on http://localhost:5000
```

### 4. Client

```bash
cd client
cp .env.example .env      # set VITE_API_URL if needed
npm install
npm run dev               # starts on http://localhost:5173
```

---

## Default admin credentials

| Field    | Value                   |
|----------|-------------------------|
| Email    | `admin@eventhub.com`    |
| Password | `admin123`              |

Change these after first login by updating the `admins` table with a new bcrypt hash.

---

## API reference

Base URL: `http://localhost:5000/api`

Protected routes require `Authorization: Bearer <token>`.

### Events (public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/events` | List all events |
| GET | `/events/:id` | Single event |
| POST | `/events/:id/register` | Register a participant |
| GET | `/events/lookup/:query` | Look up by Registration ID or email |

### Admin (protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/login` | Obtain JWT |
| POST | `/admin/events` | Create event |
| PUT | `/admin/events/:id` | Update event |
| DELETE | `/admin/events/:id` | Delete event |
| GET | `/admin/events/:id/participants` | List participants |
| GET | `/admin/events/:id/export` | Download participants CSV |

---

## Scripts

| Location | Command | Description |
|----------|---------|-------------|
| `server/` | `npm run dev` | Start API with hot reload |
| `server/` | `npm start` | Start API (production) |
| `client/` | `npm run dev` | Start Vite dev server |
| `client/` | `npm run build` | Production build |
| `client/` | `npm run preview` | Preview production build |

---

## Environment variables

### server/.env

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 5000) |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Secret for signing JWTs (keep this private) |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `8h`) |

### client/.env

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Base URL of the server API |

---

## Contributing

1. Create a feature branch from `main`.
2. Use [Conventional Commits](https://www.conventionalcommits.org/).
3. Open a pull request; ensure tests pass before requesting review.
