const { pool } = require('../db/mysql');
const { syncAgents, syncConversations } = require('../services/elevenlabs');

async function getAgents(req, res, next) {
  try {
    let synced = 0;
    try {
      synced = await syncAgents();
    } catch (syncError) {
      // If upstream sync fails, proceed with existing DB data
      console.warn('syncAgents failed:', syncError?.message || syncError);
    }
    const [rows] = await pool.execute(
      'SELECT * FROM elevenlabs_agents WHERE deleted_at IS NULL ORDER BY name ASC'
    );
    res.json({ synced, data: rows || [] });
  } catch (err) {
    return res.status(err.response?.status || 500).json({
      success: false,
      error: err.response?.data || err.message,
    });
  }
}

async function getConversations(req, res, next) {
  try {
    let synced = 0;
    try {
      synced = await syncConversations();
    } catch (syncError) {
      // If upstream sync fails, proceed with existing DB data
      console.warn('syncConversations failed:', syncError?.message || syncError);
    }
    const { agent_external_id, page = '1', limit = '10' } = req.query || {};
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const offset = (pageNum - 1) * limitNum;

    const conditions = ['deleted_at IS NULL'];
    const params = [];
    if (agent_external_id) {
      conditions.push('agent_external_id = ?');
      params.push(agent_external_id);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.execute(
      `SELECT * FROM elevenlabs_conversations ${where} ORDER BY started_at DESC, id DESC LIMIT ${offset}, ${limitNum}`,
      params
    );
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total FROM elevenlabs_conversations ${where}`,
      params
    );
    const total = countRows[0]?.total || 0;
    res.json({
      synced,
      data: rows || [],
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    return res.status(err.response?.status || 500).json({
      success: false,
      error: err.response?.data || err.message,
    });
  }
}

module.exports = {
  getAgents,
  getConversations,
};

