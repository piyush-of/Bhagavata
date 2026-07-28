const request = require('supertest');
const { createApp } = require('../app');

const app = createApp();

describe('Auth', () => {
  const credentials = { email: 'seeker@example.com', password: 'a-strong-password' };

  it('signs up a new user and issues a token', async () => {
    const res = await request(app).post('/api/auth/signup').send(credentials);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(credentials.email);
  });

  it('rejects signup with an invalid email', async () => {
    const res = await request(app).post('/api/auth/signup').send({ email: 'not-an-email', password: 'password123' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects duplicate signups with the same email', async () => {
    await request(app).post('/api/auth/signup').send(credentials);
    const res = await request(app).post('/api/auth/signup').send(credentials);
    expect(res.status).toBe(409);
  });

  it('logs in with correct credentials and rejects wrong ones', async () => {
    await request(app).post('/api/auth/signup').send(credentials);

    const good = await request(app).post('/api/auth/login').send(credentials);
    expect(good.status).toBe(200);
    expect(good.body.token).toBeDefined();

    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: 'wrong-password' });
    expect(bad.status).toBe(401);
    expect(bad.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('rejects /me without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns the profile for a valid token', async () => {
    const signup = await request(app).post('/api/auth/signup').send(credentials);
    const token = signup.body.token;

    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(credentials.email);
  });

  it('refreshes the session using the refresh cookie', async () => {
    const signup = await request(app).post('/api/auth/signup').send(credentials);
    const cookie = signup.headers['set-cookie'];

    const res = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});
