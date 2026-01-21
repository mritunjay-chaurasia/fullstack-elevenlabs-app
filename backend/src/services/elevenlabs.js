const axios = require('axios');
const { logActivity } = require('./supabase');
const { upsertAgents, upsertConversations } = require('../models/elevenlabs.model');

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const api = axios.create({
  baseURL: 'https://api.elevenlabs.io/v1',
  headers: {
    'xi-api-key': ELEVENLABS_API_KEY || '',
    'Content-Type': 'application/json',
  },
});

async function fetchAgents() {
  try {
    const { data } = await api.get('/agents');
    return data?.agents || data || [];
  } catch (err) {
    console.error(
      'ElevenLabs error (fetchAgents):',
      err.response?.status,
      err.response?.data || err.message
    );
    return [];
  }

}

async function fetchConversations() {
  try {
    const { data } = await api.get('/conversations');
    return data?.conversations || data || [];
  } catch (err) {
    console.error(
      'ElevenLabs error (fetchConversations):',
      err.response?.status,
      err.response?.data || err.message
    );
    return [];
  }
}

async function syncAgents() {
  const agents = (await fetchAgents()) || [];
  await upsertAgents(agents);
  await logActivity('elevenlabs.sync_agents', { count: agents.length });
  return agents.length;
}

async function syncConversations() {
  const conversations = (await fetchConversations()) || [];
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
