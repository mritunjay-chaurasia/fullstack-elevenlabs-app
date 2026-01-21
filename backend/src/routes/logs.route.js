const express = require('express');
const router = express.Router();
const { createLog, getLogs } = require('../controllers/logs.controller');

// POST /api/logs
router.post('/', createLog);
// GET /api/logs
router.get('/', getLogs);

module.exports = router;

