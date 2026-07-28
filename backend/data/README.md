# Bhagavad Gita dataset

`gita.json` contains all **18 chapters / 700 verses** of the Bhagavad Gita —
Sanskrit (Devanagari), IAST transliteration, English translation, and Hindi
translation for every verse, plus a chapter title/summary.

**Source:** derived from the [`divine-books`](https://www.npmjs.com/package/divine-books)
npm package (MIT licensed), normalized into a single flat structure for this
project. The underlying Sanskrit text is a public-domain ancient scripture;
the accompanying English/Hindi renderings ship under the same MIT license as
the source package.

**Shape:**
```json
{
  "chapters": [
    {
      "chapterNumber": 1,
      "title": "Arjuna Vishada Yoga",
      "summary": "...",
      "verseCount": 47,
      "verses": [
        { "verseNumber": 1, "sanskrit": "...", "transliteration": "...", "translation": "...", "hindi": "..." }
      ]
    }
  ]
}
```

Run `npm run seed` (see backend `package.json`) to load this file into MongoDB.
