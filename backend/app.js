const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

const { env } = require('./config/env');
const swaggerSpec = require('./docs/swagger');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.use('/api', apiLimiter);

  // Legacy simple ping (kept for backwards compatibility) + real health check.
  app.get('/api/ping', (req, res) => {
    res.json({ message: 'Bhagavata server is running', timestamp: new Date() });
  });
  app.use('/api/health', require('./routes/health'));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/shlokas', require('./routes/shlokas'));
  app.use('/api/meditations', require('./routes/meditations'));
  app.use('/api/users', require('./routes/users'));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
