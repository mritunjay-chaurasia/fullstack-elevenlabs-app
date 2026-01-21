const { logActivity, listLogs } = require('../services/supabase');

async function createLog(req, res, next) {
  try {
    const { action, details } = req.body || {};
    if (!action) {
      return res.status(400).json({ message: 'action is required' });
    }
    const context = {
      ...(details || {}),
      request: {
        ip: req.ip,
        method: req.method,
        path: req.originalUrl,
        userAgent: req.get('user-agent') || null,
      },
    };
    await logActivity(action, context);
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
}

async function getLogs(req, res, next) {
  try {
    const { page = '1', limit = '10' } = req.query || {};
    const { data, count } = await listLogs({ page, limit });
    res.json({
      data,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: count,
        totalPages: Math.ceil((count || 0) / Number(limit || 10)),
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createLog,
  getLogs,
};

