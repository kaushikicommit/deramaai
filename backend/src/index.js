const express = require('express');
const cors = require('cors');
require('dotenv').config();

const routes = require('./routes');
const { connectDB } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ─────────────────────────────────────────────────
// Allow frontend to talk to backend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Allow backend to read JSON from requests
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));


// ── Health Check ───────────────────────────────────────────────
// Visit http://localhost:3001/health to test if server is running
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'DermaAI backend is running',
    timestamp: new Date().toISOString() 
  });
});


// ── Routes ─────────────────────────────────────────────────────
// All API urls from routes.js will start with /api
app.use('/api', routes);


// ── 404 Handler ────────────────────────────────────────────────
// If someone visits a URL that doesn't exist
app.use((req, res) => {
  res.status(404).json({ 
    error: `Route ${req.method} ${req.path} not found` 
  });
});


// ── Error Handler ──────────────────────────────────────────────
// If anything crashes, this catches it
app.use((err, req, res, next) => {
  console.error('Error:', err.message);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File too large. Max 10MB.' });
  }

  res.status(500).json({ error: err.message || 'Internal server error' });
});


// ── Start Everything ───────────────────────────────────────────
// First connect to MongoDB, then start the server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🧴 DermaAI backend running on http://localhost:${PORT}`);
    console.log(`🔍 Health check: http://localhost:${PORT}/health`);

   if (!process.env.OPENROUTER_API_KEY) {
  console.error('⚠️  WARNING: OPENROUTER_API_KEY not set in .env');
} else {
  console.log('✅ OpenRouter API key loaded');
}
  });
});

module.exports = app;