const request = require('supertest');
const { createApp } = require('../app');
const Chapter = require('../models/Chapter');
const Shloka = require('../models/Shloka');

const app = createApp();

async function seedSample() {
  await Chapter.create({ chapterNumber: 2, title: 'Sankhya Yoga', summary: 'Test summary', verseCount: 2 });
  await Shloka.create([
    {
      chapter: 2,
      verseNumber: 47,
      sanskrit: 'karmanye vadhikaraste...',
      transliteration: 'karmanye vadhikaraste',
      translation: 'You have a right to your actions, never to the fruits.',
    },
    {
      chapter: 2,
      verseNumber: 48,
      sanskrit: 'yogastha kuru karmani...',
      transliteration: 'yogastha kuru karmani',
      translation: 'Perform action, established in yoga, abandoning attachment.',
    },
  ]);
}

describe('Shlokas', () => {
  it('returns a deterministic daily verse', async () => {
    await seedSample();
    const first = await request(app).get('/api/shlokas/daily');
    const second = await request(app).get('/api/shlokas/daily');
    expect(first.status).toBe(200);
    expect(first.body._id).toBe(second.body._id);
  });

  it('404s when no verses are seeded', async () => {
    const res = await request(app).get('/api/shlokas/daily');
    expect(res.status).toBe(404);
  });

  it('paginates and filters by chapter', async () => {
    await seedSample();
    const res = await request(app).get('/api/shlokas?chapter=2&limit=1&page=1');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(1);
    expect(res.body.total).toBe(2);
    expect(res.body.totalPages).toBe(2);
  });

  it('lists chapter summaries', async () => {
    await seedSample();
    const res = await request(app).get('/api/shlokas/chapters');
    expect(res.status).toBe(200);
    expect(res.body[0].chapterNumber).toBe(2);
  });

  it('requires auth to bookmark a verse', async () => {
    await seedSample();
    const shloka = await Shloka.findOne({ verseNumber: 47 });
    const res = await request(app).post(`/api/shlokas/${shloka._id}/bookmark`);
    expect(res.status).toBe(401);
  });

  it('toggles a bookmark for a logged-in user', async () => {
    await seedSample();
    const shloka = await Shloka.findOne({ verseNumber: 47 });
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'bookmarker@example.com', password: 'password123' });
    const token = signup.body.token;

    const on = await request(app)
      .post(`/api/shlokas/${shloka._id}/bookmark`)
      .set('Authorization', `Bearer ${token}`);
    expect(on.status).toBe(200);
    expect(on.body.bookmarked).toBe(true);

    const off = await request(app)
      .post(`/api/shlokas/${shloka._id}/bookmark`)
      .set('Authorization', `Bearer ${token}`);
    expect(off.body.bookmarked).toBe(false);
  });
});
