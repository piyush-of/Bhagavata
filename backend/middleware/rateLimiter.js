const rateLimit = require('express-rate-limit');

// 5 attempts / 15 min per IP on auth endpoints — mitigates brute-force
// credential stuffing against /login and /signup.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again in 15 minutes.' } },
});

// A looser general limiter for the rest of the API.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many requests. Slow down.' } },
});

module.exports = { authLimiter, apiLimiter };
