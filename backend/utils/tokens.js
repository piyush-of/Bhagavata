const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { env } = require('../config/env');

// Short-lived access token carried in the Authorization header.
function signAccessToken(userId) {
  return jwt.sign({ user: { id: userId } }, env.JWT_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL });
}

// Long-lived refresh token — signed separately with its own secret so a
// leaked access-token secret can't be used to mint refresh tokens.
function signRefreshToken(userId) {
  return jwt.sign({ user: { id: userId } }, env.JWT_REFRESH_SECRET, { expiresIn: env.REFRESH_TOKEN_TTL });
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

// We only ever store a hash of the refresh token server-side (in
// User.refreshTokenHash), never the raw token — same principle as passwords.
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

const REFRESH_COOKIE_NAME = 'bhagavata_refresh';

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
  maxAge: env.REFRESH_TOKEN_TTL_MS,
};

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  REFRESH_COOKIE_NAME,
  refreshCookieOptions,
};
