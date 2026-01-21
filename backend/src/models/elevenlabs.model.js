const { pool } = require('../db/mysql');

async function upsertAgent(conn, { externalId, name, metadata }) {
  const sql =
    'INSERT INTO elevenlabs_agents (external_id, name, metadata) VALUES (?, ?, ?) ' +
    'ON DUPLICATE KEY UPDATE name = VALUES(name), metadata = VALUES(metadata), updated_at = CURRENT_TIMESTAMP';
  const params = [externalId, name, JSON.stringify(metadata ?? null)];
  await conn.execute(sql, params);
}

async function upsertAgents(agents) {
  if (!agents || agents.length === 0) return 0;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const agent of agents) {
      const externalId = agent.id || agent.agent_id || agent.external_id;
      if (!externalId) continue;
      const name = agent.name || '';
      await upsertAgent(conn, { externalId, name, metadata: agent });
    }
    await conn.commit();
    return agents.length;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

async function upsertConversation(conn, { externalId, agentExternalId, title, startedAt, metadata }) {
  const sql =
    'INSERT INTO elevenlabs_conversations (external_id, agent_external_id, title, started_at, metadata) ' +
    'VALUES (?, ?, ?, ?, ?) ' +
    'ON DUPLICATE KEY UPDATE title = VALUES(title), started_at = VALUES(started_at), metadata = VALUES(metadata), updated_at = CURRENT_TIMESTAMP';
  const params = [
    externalId,
    agentExternalId ?? null,
    title ?? '',
    startedAt ?? null,
    JSON.stringify(metadata ?? null),
  ];
  await conn.execute(sql, params);
}

async function upsertConversations(conversations) {
  if (!conversations || conversations.length === 0) return 0;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const conv of conversations) {
      const externalId = conv.id || conv.conversation_id || conv.external_id;
      if (!externalId) continue;
      const agentExternalId = conv.agent_id || conv.agent_external_id || null;
      const title = conv.title || '';
      const startedAt =
        conv.started_at ||
        conv.created_at ||
        (conv.timestamp ? new Date(conv.timestamp).toISOString().slice(0, 19).replace('T', ' ') : null);
      await upsertConversation(conn, {
        externalId,
        agentExternalId,
        title,
        startedAt,
        metadata: conv,
      });
    }
    await conn.commit();
    return conversations.length;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

module.exports = {
  upsertAgents,
  upsertConversations,
};

