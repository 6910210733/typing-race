const path = require('path');
const http = require('http');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
require('dotenv').config();

const { testConnection } = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const { cleanupExpiredRooms } = require('./models/roomModel');
const { initSocketServer } = require('./socket');

const guestRoutes = require('./routes/guestRoutes');
const carRoutes = require('./routes/carRoutes');
const roomRoutes = require('./routes/roomRoutes');
const raceRoutes = require('./routes/raceRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();
const server = http.createServer(app);

// Security & middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com"
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com"
        ],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com",
          "data:"
        ],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'", "ws:", "wss:"]
      }
    }
  })
);
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(compression());
app.use(express.json({ limit: '64kb' }));
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    await testConnection();
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'db_unavailable', error: err.message });
  }
});

// REST API routes
app.use('/api/guest', guestRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/races', raceRoutes);
app.use('/api/stats', statsRoutes);

// Friendly invitation URL redirect: /join/ROOM_CODE -> /join-room.html?code=ROOM_CODE
app.get('/join/:roomCode', (req, res) => {
  const code = String(req.params.roomCode || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8);
  res.redirect(`/join-room.html?code=${encodeURIComponent(code)}`);
});

// Serve static frontend files
const clientDir = path.join(__dirname, '../client');
app.use(express.static(clientDir));

// Error handler
app.use(errorHandler);

// Initialize Socket.IO
const io = initSocketServer(server);
app.set('io', io);

// Periodic room expiration cleanup (every 5 minutes)
const cleanupTimer = setInterval(() => {
  cleanupExpiredRooms().catch((err) => {
    console.error('[Room Cleanup Error]', err.message);
  });
}, 5 * 60 * 1000);

const PORT = Number(process.env.PORT || 3000);

async function start() {
  try {
    await testConnection();
    console.log('[MySQL] Connected to database successfully.');
  } catch (err) {
    console.warn('[MySQL] Warning: Could not connect to MySQL at startup:', err.message);
    console.warn('[MySQL] Ensure MySQL is running and run `npm run db:init`.');
  }

  server.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`  TYPING DRAG RACING Server running on port ${PORT}`);
    console.log(`  Open http://localhost:${PORT}`);
    console.log(`=================================================`);
  });
}

process.on('SIGTERM', () => {
  clearInterval(cleanupTimer);
  server.close(() => process.exit(0));
});

start();
