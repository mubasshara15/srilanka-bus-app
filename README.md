# 🚌 Smart Sri Lanka Bus Timetable Web Application

A production-ready full-stack web application for searching Sri Lanka bus routes, viewing timetables, and managing bus schedules — built with Node.js, Express, MySQL, and vanilla HTML/CSS/JavaScript.

---

## 📁 Project Folder Structure

```
srilanka-bus-app/
├── backend/
│   ├── config/
│   │   └── database.js          # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js    # Register, Login, Profile
│   │   ├── busController.js     # Bus CRUD
│   │   ├── routeController.js   # Route CRUD + search
│   │   ├── timetableController.js # Timetable CRUD + peak logic
│   │   └── favoriteController.js  # User favorites
│   ├── database/
│   │   └── seed.js              # Database seeder
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js
│   │   ├── buses.js
│   │   ├── routes.js
│   │   ├── timetables.js
│   │   └── favorites.js
│   ├── .env.example
│   ├── package.json
│   └── server.js                # Express app entry point
│
├── database/
│   └── schema.sql               # Full MySQL schema + sample data
│
├── frontend/
│   ├── css/
│   │   └── style.css            # Global responsive stylesheet
│   ├── js/
│   │   ├── api.js               # API client (fetch wrappers)
│   │   ├── app.js               # Utilities: Toast, Theme, Modal, Nav
│   │   └── navbar.js            # Shared navbar + auth modal
│   ├── pages/
│   │   ├── timetable.html       # Search results + timetable table
│   │   ├── route-detail.html    # Single route details + stops
│   │   ├── routes.html          # Browse all routes
│   │   ├── favorites.html       # Saved routes (requires login)
│   │   └── admin.html           # Admin dashboard + CRUD
│   └── index.html               # Home page with hero + search
│
├── frontend-server.js           # Simple static file server
└── README.md
```

---

## ✅ Prerequisites

Install the following before starting:

- **Node.js** v18+ — https://nodejs.org
- **MySQL** 8.0+ — https://dev.mysql.com/downloads/
- **npm** (comes with Node.js)

Verify installations:
```bash
node --version    # should be v18+
npm --version
mysql --version
```

---

## 🚀 Step-by-Step Setup

### Step 1 — Clone or Extract the Project

```bash
# If you have git:
git clone <your-repo-url>
cd srilanka-bus-app

# Or just navigate to the extracted folder:
cd srilanka-bus-app
```

---

### Step 2 — Configure the Backend

```bash
cd backend
cp .env.example .env
```

Open `.env` and update your MySQL credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=sl_bus_db

JWT_SECRET=change_this_to_a_long_random_string_in_production
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:3000
```

---

### Step 3 — Install Backend Dependencies

```bash
# Make sure you're in the backend/ folder
cd backend
npm install
```

---

### Step 4 — Seed the Database

This creates the database, all tables, and inserts sample data:

```bash
# Still in backend/ folder
npm run seed
```

You should see:
```
✅ Connected to MySQL
✅ Tables created
✅ Users seeded
✅ Buses seeded
✅ Routes seeded
✅ Timetables seeded
✅ Stops seeded
🎉 Database seeded successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Admin Login: admin@slbus.lk / Mubasshara@20
User Login:  kamal@example.com / User@123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

### Step 5 — Start the Backend Server

```bash
# Development (with auto-reload):
npm run dev

# Production:
npm start
```

The API will run at: **http://localhost:5000**

Test it: Open http://localhost:5000/api/health in your browser.

---

### Step 6 — Serve the Frontend

Open a **new terminal** and navigate to the project root (not backend/):

```bash
cd srilanka-bus-app    # project root
node frontend-server.js
```

The frontend will be at: **http://localhost:3000**

**Alternative:** You can also use VS Code Live Server extension — just open `frontend/index.html` and click "Go Live".

---

### Step 7 — Open the Application

| URL | Page |
|-----|------|
| http://localhost:3000 | 🏠 Home |
| http://localhost:3000/pages/timetable.html | 📅 Timetable Search |
| http://localhost:3000/pages/routes.html | 🗺️ Browse Routes |
| http://localhost:3000/pages/favorites.html | ❤️ My Favorites |
| http://localhost:3000/pages/admin.html | ⚙️ Admin Panel |

---

## 🔑 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@slbus.lk | Mubasshara@20 |
| User | kamal@example.com | User@123 |
| User | nimal@example.com | User@123 |

---

## 🌐 API Endpoints Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | ❌ | Register new user |
| POST | /api/auth/login | ❌ | Login, get JWT token |
| GET | /api/auth/profile | ✅ | Get current user profile |
| PUT | /api/auth/profile | ✅ | Update self profile |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/users | 🔐 Admin | List all users (admin-only) |

### Buses
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/buses | ❌ | List all buses (search, filter) |
| GET | /api/buses/:id | ❌ | Get single bus |
| POST | /api/buses | 🔐 Admin | Create bus |
| PUT | /api/buses/:id | 🔐 Admin | Update bus |
| DELETE | /api/buses/:id | 🔐 Admin | Delete bus |

### Routes
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/routes | ❌ | List/search routes (?from=X&to=Y) |
| GET | /api/routes/locations | ❌ | Location autocomplete |
| GET | /api/routes/:id | ❌ | Route detail with stops + timetable |
| POST | /api/routes | 🔐 Admin | Create route |
| PUT | /api/routes/:id | 🔐 Admin | Update route |
| DELETE | /api/routes/:id | 🔐 Admin | Delete route |

### Timetables
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/timetables | ❌ | List timetables (filter by route/bus/time) |
| GET | /api/timetables/search | ❌ | Search by from/to/date |
| GET | /api/timetables/analytics/summary | ❌ | Dashboard stats |
| GET | /api/timetables/:id | ❌ | Single timetable |
| POST | /api/timetables | 🔐 Admin | Create schedule |
| PUT | /api/timetables/:id | 🔐 Admin | Update schedule |
| DELETE | /api/timetables/:id | 🔐 Admin | Delete schedule |

### Favorites
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/favorites | ✅ User | Get user's favorites |
| POST | /api/favorites | ✅ User | Add favorite route |
| GET | /api/favorites/check/:route_id | ✅ User | Check if favorited |
| DELETE | /api/favorites/:route_id | ✅ User | Remove favorite |

---

## 🔧 Features Overview

| Feature | Status |
|---------|--------|
| ✅ Route search (from → to) with autocomplete | Done |
| ✅ Bus number search | Done |
| ✅ Timetable display with departure/arrival | Done |
| ✅ Peak time detection (Morning/Evening peak) | Done |
| ✅ Upcoming bus indicator (next 2 hours) | Done |
| ✅ Filter by bus type, AC, peak/off-peak | Done |
| ✅ User registration & login (JWT) | Done |
| ✅ Save / remove favorite routes | Done |
| ✅ Dark mode toggle | Done |
| ✅ Admin panel — full CRUD for buses/routes/schedules | Done |
| ✅ Analytics dashboard | Done |
| ✅ Route detail page with stop timeline | Done |
| ✅ Responsive mobile-friendly design | Done |

---

## 🛠 Troubleshooting

**"Cannot connect to MySQL"**
- Ensure MySQL is running: `sudo service mysql start` (Linux) or start from MySQL Workbench
- Check `.env` credentials match your MySQL setup

**"CORS error in browser"**
- Make sure the backend is running on port 5000
- Make sure frontend is served from port 3000 (not opened as a file)

**"Invalid token" errors**
- Clear localStorage in browser DevTools → Application → Local Storage
- Login again

**Port already in use**
- Kill existing processes: `npx kill-port 5000` or `npx kill-port 3000`

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js 18, Express.js 4 |
| Database | MySQL 8.0 |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Security | Helmet, CORS, Rate Limiting |
| Dev | Nodemon |

---

*Built with ❤️ for Sri Lanka 🇱🇰*
