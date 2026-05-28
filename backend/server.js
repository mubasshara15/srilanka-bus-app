// server.js - Main Express application entry point

const fs = require('fs');
const path = require('path');
require('dotenv').config();

if (!fs.existsSync('.env')) {
  console.warn(
    '⚠️ .env file not found. Please copy .env.example to .env and set your MySQL credentials.'
  );
}

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { testConnection } = require('./config/database');
const ticketRoutes = require('./routes/tickets');

const app = express();
const PORT = process.env.PORT || 5000;

/* ==========================================================================
   SECURITY
========================================================================== */
app.use(
  helmet({
    contentSecurityPolicy: false
  })
);

/* ==========================================================================
   CORS
========================================================================== */
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://127.0.0.1:3000',
  'http://localhost:3000',
  'http://127.0.0.1:5500',
  'http://127.0.0.1:5501',
  'http://localhost:5000'
];

const isLocalHostOrigin = (origin) => {
  if (!origin || origin === 'null') return true;

  try {
    const url = new URL(origin);

    return (
      url.protocol === 'http:' &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (isLocalHostOrigin(origin) || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);

/* ==========================================================================
   RATE LIMITING
========================================================================== */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.'
  }
});

app.use('/api/', limiter);

/* ==========================================================================
   BODY PARSER
========================================================================== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ==========================================================================
   LOGGER
========================================================================== */
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

/* ==========================================================================
   STATIC FRONTEND FILES
   THIS FIXES CSS/JS/IMAGES NOT LOADING
========================================================================== */
app.use(express.static(path.join(__dirname, '../frontend')));

/* ==========================================================================
   API ROUTES
========================================================================== */
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/buses', require('./routes/buses'));
app.use('/api/routes', require('./routes/routes'));
app.use('/api/timetables', require('./routes/timetables'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/tickets', ticketRoutes);

/* ==========================================================================
   HEALTH CHECK
========================================================================== */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'SL Bus API is running 🚌',
    timestamp: new Date()
  });
});

/* ==========================================================================
   HOMEPAGE
========================================================================== */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

/* ==========================================================================
   GLOBAL ERROR HANDLER
========================================================================== */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  res.status(500).json({
    success: false,
    message: 'Internal server error.'
  });
});

/* ==========================================================================
   START SERVER
========================================================================== */
const start = async () => {
  try {
    await testConnection();

    app.listen(PORT, () => {
      console.log(`🚌 Smart SL Bus API running at http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('❌ Server startup failed:', err);
    process.exit(1);
  }
};

start();
