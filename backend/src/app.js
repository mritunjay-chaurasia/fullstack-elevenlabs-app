require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { pool } = require('./db/mysql');
const routes = require('./routes/index.js');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/api/health', async (req, res) => {
  try {
    // quick db ping
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    return res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    return res.status(500).json({ status: 'error', db: 'disconnected', message: err.message });
  }
});

// Routes
app.use('/api', routes);

// Root
app.get('/', (req, res) => {
  res.send('Backend is running');
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    // Log DB connection status on startup
    (async () => {
      try {
        const conn = await pool.getConnection();
        await conn.ping();
        conn.release();
        console.log('MySQL connection: connected');
      } catch (e) {
        console.error('MySQL connection: failed -', e.message);
      }
    })();
  });
}

module.exports = app;