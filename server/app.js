
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const chatRoutes = require('./routes/chatRoutes');

const app = express();

// app.use(helmet());
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      'frame-ancestors': ["'self'", process.env.NEXORA_URL || 'http://localhost:5173'],
    },
  },
}));

// app.js in Nexon AI BE
app.use(cors({
  origin: [
    process.env.CLIENT_URL,               // Nexon AI's own origin
    process.env.NEXORA_URL || 'http://localhost:5173', // Nexora embedding origin
  ],
  credentials: false,
}));

app.use(express.json({ limit: '20kb' }));

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false
}));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Nexon AI API is running'
  });
});

app.use('/api/chat', chatRoutes);

module.exports = app;
