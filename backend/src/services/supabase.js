const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase = null;
if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function logActivity(action, details = {}) {
  if (!supabase) {
    // No-op when not configured
    return;
  }
  try {
    await supabase.from('activity_logs').insert({
      action,
      details,
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('Failed to write activity log to Supabase:', e.message);
  }
}

async function listLogs({ page = 1, limit = 10 }) {
  if (!supabase) {
    return { data: [], count: 0 };
  }
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const from = (pageNum - 1) * limitNum;
  const to = from + limitNum - 1;
  const { data, count, error } = await supabase
    .from('activity_logs')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) {
    throw error;
  }
  return { data, count };
}

module.exports = {
  logActivity,
  listLogs,
};

