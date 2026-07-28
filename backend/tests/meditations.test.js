const request = require('supertest');
const { createApp } = require('../app');

const app = createApp();

async function signupAndGetToken() {
  const res = await request(app)
    .post('/api/auth/signup')
    .send({ email: 'meditator@example.com', password: 'password123' });
  return res.body.token;
}

describe('Meditations', () => {
  it('rejects logging a session without auth', async () => {
    const res = await request(app).post('/api/meditations').send({ durationMinutes: 10 });
    expect(res.status).toBe(401);
  });

  it('logs a session and returns it in history', async () => {
    const token = await signupAndGetToken();
    const log = await request(app)
      .post('/api/meditations')
      .set('Authorization', `Bearer ${token}`)
      .send({ durationMinutes: 10, notes: 'Morning session' });
    expect(log.status).toBe(201);

    const history = await request(app).get('/api/meditations').set('Authorization', `Bearer ${token}`);
    expect(history.body.length).toBe(1);
    expect(history.body[0].durationMinutes).toBe(10);
  });

  it('rejects an invalid duration', async () => {
    const token = await signupAndGetToken();
    const res = await request(app)
      .post('/api/meditations')
      .set('Authorization', `Bearer ${token}`)
      .send({ durationMinutes: 0 });
    expect(res.status).toBe(400);
  });

  it('computes aggregate stats', async () => {
    const token = await signupAndGetToken();
    await request(app).post('/api/meditations').set('Authorization', `Bearer ${token}`).send({ durationMinutes: 10 });
    await request(app).post('/api/meditations').set('Authorization', `Bearer ${token}`).send({ durationMinutes: 15 });

    const stats = await request(app).get('/api/meditations/stats').set('Authorization', `Bearer ${token}`);
    expect(stats.status).toBe(200);
    expect(stats.body.totalMinutes).toBe(25);
    expect(stats.body.totalSessions).toBe(2);
    expect(stats.body.currentStreak).toBeGreaterThanOrEqual(1);
  });
});
