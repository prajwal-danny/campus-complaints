const severityPoints = { low: 1, medium: 2, high: 3, critical: 4 };

function calcPriority(c) {
  const ageDays = Math.floor((Date.now() - new Date(c.createdAt)) / (1000 * 60 * 60 * 24));
  const upvotes = c.upvotes ? c.upvotes.length : 0;
  const affected = Math.max(1, c.affectedUsers || 1);
  return (severityPoints[c.severity] || 2) * 3 + upvotes * 2 + (affected - 1) + ageDays;
}

module.exports = { calcPriority };