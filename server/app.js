require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const chatRoutes = require('./routes/chatRoutes');

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'frame-ancestors': [
          "'self'",
          process.env.NEXORA_URL || 'http://localhost:5173',
        ],
      },
    },
  })
);

app.use(
  cors({
    origin: [
      process.env.CLIENT_URL,
      process.env.NEXORA_URL || 'http://localhost:5173',
    /^http:\/\/192\.168\.\d+\.\d+:\d+$/,
    ],
    credentials: false,
  })
);

app.use(express.json({ limit: '50kb' })); // raised from 20kb

// ---------- REQUEST LOGGER ----------
app.use((req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();

  console.log(`➡️  [${timestamp}] ${req.method} ${req.originalUrl}`);

  // Log response status when it finishes
  res.on('finish', () => {
    const duration = Date.now() - start;
    const emoji = res.statusCode >= 500 ? '💥' : res.statusCode >= 400 ? '⚠️' : '✅';
    console.log(
      `${emoji} [${timestamp}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`
    );
  });

  next();
});

// ---------- 404 HANDLER (so you SEE unknown routes) ----------
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100, // raised from 30
  standardHeaders: true,
  legacyHeaders: false,
}));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Nexon AI API is running',
  });
});

app.use('/api/chat', chatRoutes);

// ---------- CATCH-ALL 404 ----------
app.use((req, res) => {
  console.warn(`⚠️  [Nexon AI] 404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ---------- GLOBAL ERROR HANDLER ----------
app.use((err, req, res, next) => {
  console.error('\n💥 [Nexon AI] Express error handler caught:', err.message);
  console.error('Stack:', err.stack);
  console.error('──────────────────────────────────────────\n');
  res.status(500).json({ success: false, message: 'Internal server error' });
});

module.exports = app;