const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// GET /api/health — distinct from /api/ping: also checks DB connectivity.
// Suitable for uptime monitors / container orchestrator health checks.
router.get('/', (req, res) => {
  const dbState = mongoose.connection.readyState; // 1 = connected
  const dbOk = dbState === 1;
  res.status(dbOk ? 200 : 503).json({
    status: dbOk ? 'ok' : 'degraded',
    uptimeSeconds: process.uptime(),
    db: { connected: dbOk, state: dbState },
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
