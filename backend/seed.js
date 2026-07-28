// Seeds MongoDB with the full, real 18-chapter / 700-verse Bhagavad Gita
// dataset from data/gita.json (see data/README.md for provenance).
//
// Replaces the old Wikipedia-scraping approach: it was fragile (page
// structure can change), only yielded chapter summaries (no real verses),
// and wasn't idempotent. This version upserts, so it's safe to re-run.
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { assertEnv, env } = require('./config/env');
const Chapter = require('./models/Chapter');
const Shloka = require('./models/Shloka');

assertEnv();

async function seedDatabase() {
  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const raw = fs.readFileSync(path.join(__dirname, 'data', 'gita.json'), 'utf-8');
    const { chapters } = JSON.parse(raw);

    let chapterCount = 0;
    let verseCount = 0;

    for (const chapter of chapters) {
      await Chapter.findOneAndUpdate(
        { chapterNumber: chapter.chapterNumber },
        {
          chapterNumber: chapter.chapterNumber,
          title: chapter.title,
          summary: chapter.summary,
          verseCount: chapter.verseCount,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      chapterCount += 1;

      const ops = chapter.verses.map((v) => ({
        updateOne: {
          filter: { chapter: chapter.chapterNumber, verseNumber: v.verseNumber },
          update: {
            $set: {
              chapter: chapter.chapterNumber,
              verseNumber: v.verseNumber,
              sanskrit: v.sanskrit,
              transliteration: v.transliteration,
              translation: v.translation,
              hindi: v.hindi,
            },
          },
          upsert: true,
        },
      }));
      if (ops.length > 0) {
        const result = await Shloka.bulkWrite(ops);
        verseCount += result.upsertedCount + result.modifiedCount;
      }
    }

    console.log(`Seeded ${chapterCount} chapters and ${verseCount} verse writes (upserted/updated).`);
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err.message);
    process.exit(1);
  }
}

seedDatabase();
