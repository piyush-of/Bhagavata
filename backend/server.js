const mongoose = require('mongoose');
const { assertEnv, env } = require('./config/env');

assertEnv(); // fail fast if secrets/DB URI are missing or placeholder values

const { createApp } = require('./app');
const app = createApp();

mongoose
  .connect(env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(env.PORT, () => {
      console.log(`Server listening on port ${env.PORT} (${env.NODE_ENV})`);
    });
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB:', err.message);
    process.exit(1);
  });
