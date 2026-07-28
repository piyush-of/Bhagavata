const dotenv = require('dotenv');
dotenv.config();

// Vars that MUST be set — the app refuses to boot without them.
// This is the fix for the biggest security hole in the original codebase:
// JWT_SECRET/MONGODB_URI silently falling back to hardcoded defaults.
const REQUIRED = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'MONGODB_URI'];

function assertEnv() {
  const missing = REQUIRED.filter((key) => !process.env[key] || process.env[key].trim() === '');

  if (missing.length > 0) {
    console.error(
      '\n[FATAL] Missing required environment variable(s): ' +
        missing.join(', ') +
        '\nCopy backend/.env.example to backend/.env and fill in real values.\n'
    );
    process.exit(1);
  }

  if (process.env.JWT_SECRET === 'secret123' || process.env.JWT_REFRESH_SECRET === 'secret123') {
    console.error('\n[FATAL] Refusing to boot with a placeholder JWT secret. Set a real random value.\n');
    process.exit(1);
  }
}

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || '15m',
  REFRESH_TOKEN_TTL: process.env.REFRESH_TOKEN_TTL || '7d',
  REFRESH_TOKEN_TTL_MS: parseInt(process.env.REFRESH_TOKEN_TTL_MS, 10) || 7 * 24 * 60 * 60 * 1000,
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12,
};

module.exports = { assertEnv, env };
