function buildPagination(page, limit) {
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const offset = (pageNum - 1) * limitNum;
  return { pageNum, limitNum, offset };
}

module.exports = { buildPagination };

