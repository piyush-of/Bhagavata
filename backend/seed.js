const axios = require('axios');
const cheerio = require('cheerio');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Chapter = require('./models/Chapter');
const Shloka = require('./models/Shloka');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bhagavata-wellness';

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // 1. Scrape Wikipedia for Chapters
    console.log('Scraping Wikipedia for chapters...');
    const response = await axios.get('https://en.wikipedia.org/wiki/Bhagavad_Gita', {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
    });
    const $ = cheerio.load(response.data);
    
    let chapters = [];
    $('dt').each((i, el) => {
        const titleText = $(el).text().trim();
        if (titleText.toLowerCase().includes('chapter')) {
            const summary = $(el).next('dd').text().trim() || $(el).next('p').text().trim() || 'Summary dynamically scraped from Wikipedia.';
            const match = titleText.match(/Chapter (\d+)/i);
            const num = match ? parseInt(match[1]) : i + 1;
            
            // Avoid duplicates
            if (!chapters.find(c => c.chapterNumber === num)) {
              chapters.push({
                  chapterNumber: num,
                  title: titleText,
                  summary: summary
              });
            }
        }
    });

    if (chapters.length === 0) {
        console.log('Could not find chapters via <dt>. Providing fallback standard chapters.');
        chapters = [
            { chapterNumber: 1, title: "Chapter 1: Arjuna Visada Yoga", summary: "Arjuna's Sorrow - The dilemma of the warrior on the battlefield." },
            { chapterNumber: 2, title: "Chapter 2: Sankhya Yoga", summary: "Transcendental Knowledge - The eternal nature of the soul." },
            { chapterNumber: 3, title: "Chapter 3: Karma Yoga", summary: "The Path of Action - Performing duties without attachment." },
            { chapterNumber: 4, title: "Chapter 4: Jnana Yoga", summary: "The Path of Knowledge - Wisdom and renunciation of actions." }
        ];
    } else {
        // Sort by chapter number
        chapters.sort((a,b) => a.chapterNumber - b.chapterNumber);
    }

    await Chapter.deleteMany({});
    await Chapter.insertMany(chapters);
    console.log(`Seeded ${chapters.length} chapters.`);

    // 2. Seed Sample Shlokas
    const shlokas = [
        {
            title: "The Eternal Soul",
            verse: "nainam chhindanti shastrani nainam dahati pavakah\nna chainam kledayantyapo na shoshayati marutah",
            translation: "Weapons cannot shred the soul, nor can fire burn it. Water cannot wet it, nor can the wind dry it.",
            meaning: "The soul is eternal, indestructible, and beyond the elements of the physical world.",
            chapter: 2,
            verseNumber: 23
        },
        {
            title: "Duty and Attachment",
            verse: "karmanye vadhikaraste ma phaleshu kadachana\nma karma-phala-hetur bhur ma te sango ’stvakarmani",
            translation: "You have a right to perform your prescribed duty, but you are not entitled to the fruits of action.",
            meaning: "Focus on the execution of your duties without attachment to the results or a desire for personal gain.",
            chapter: 2,
            verseNumber: 47
        }
    ];

    await Shloka.deleteMany({});
    await Shloka.insertMany(shlokas);
    console.log(`Seeded ${shlokas.length} shlokas.`);

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err.message);
    process.exit(1);
  }
}

seedDatabase();
