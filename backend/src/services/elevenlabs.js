const axios = require('axios');
const { logActivity } = require('./supabase');
const { upsertAgents, upsertConversations } = require('../models/elevenlabs.model');

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const api = axios.create({
  baseURL: 'https://api.elevenlabs.io',
  headers: {
    'xi-api-key': ELEVENLABS_API_KEY || '',
    'Content-Type': 'application/json',
  },
});

async function fetchAgents() {
  const { data } = await api.get('/v1/agents');
  return data?.agents || data || [];
}

async function fetchConversations() {
  const { data } = await api.get('/v1/conversations');
  return data?.conversations || data || [];
}

async function syncAgents() {
  const agents = await fetchAgents();
  await upsertAgents(agents);
  await logActivity('elevenlabs.sync_agents', { count: agents.length });
  return agents.length;
}

async function syncConversations() {
  const conversations = await fetchConversations();
  await upsertConversations(conversations);
  await logActivity('elevenlabs.sync_conversations', {
    count: conversations.length,
  });
  return conversations.length;
}

module.exports = {
  fetchAgents,
  fetchConversations,
  syncAgents,
  syncConversations,
};
