const express = require('express');
const router = express.Router();
const { getAgents, getConversations } = require('../controllers/elevenlabs.controller');

// GET /api/elevenlabs/agents
router.get('/agents', getAgents);
// GET /api/elevenlabs/conversations
router.get('/conversations', getConversations);

module.exports = router;
