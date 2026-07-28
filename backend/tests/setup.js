const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Test env vars must exist before config/env.js is required anywhere.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-not-for-prod';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-not-for-prod';
process.env.CORS_ORIGIN = 'http://localhost:5173';

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  await mongoose.connect(process.env.MONGODB_URI);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});
