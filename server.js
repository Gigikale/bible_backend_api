const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all routes
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

// Test route to verify server is working
app.get('/', (req, res) => {
  res.json({ 
    message: 'Bible API Server is running!',
    endpoints: {
      books: '/api/books',
      chapters: '/api/books/:book/chapters/:chapter',
      search: '/api/search/:query'
    }
  });
});

// Sample Bible data
const bibleData = {
  genesis: [
    {
      chapter: 1,
      verses: [
        { verse: 1, text: "In the beginning God created the heavens and the earth." },
        { verse: 2, text: "The earth was without form and void, and darkness was over the face of the deep. And the Spirit of God was hovering over the face of the waters." },
        { verse: 3, text: "And God said, 'Let there be light,' and there was light." },
        { verse: 4, text: "And God saw that the light was good. And God separated the light from the darkness." },
        { verse: 5, text: "God called the light Day, and the darkness he called Night. And there was evening and there was morning, the first day." }
      ]
    },
    {
      chapter: 2,
      verses: [
        { verse: 1, text: "Thus the heavens and the earth were finished, and all the host of them." },
        { verse: 2, text: "And on the seventh day God finished his work that he had done, and he rested on the seventh day from all his work that he had done." }
      ]
    }
  ],
  john: [
    {
      chapter: 1,
      verses: [
        { verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
        { verse: 2, text: "He was in the beginning with God." },
        { verse: 3, text: "All things were made through him, and without him was not any thing made that was made." },
        { verse: 4, text: "In him was life, and the life was the light of men." }
      ]
    }
  ],
  matthew: [
    {
      chapter: 1,
      verses: [
        { verse: 1, text: "The book of the genealogy of Jesus Christ, the son of David, the son of Abraham." },
        { verse: 2, text: "Abraham was the father of Isaac, and Isaac the father of Jacob, and Jacob the father of Judah and his brothers." }
      ]
    }
  ]
};

// Get all books
app.get('/api/books', (req, res) => {
  const books = [
    { name: 'Genesis', abbreviation: 'genesis', chapters: 50 },
    { name: 'Exodus', abbreviation: 'exodus', chapters: 40 },
    { name: 'Matthew', abbreviation: 'matthew', chapters: 28 },
    { name: 'Mark', abbreviation: 'mark', chapters: 16 },
    { name: 'Luke', abbreviation: 'luke', chapters: 24 },
    { name: 'John', abbreviation: 'john', chapters: 21 }
  ];
  res.json(books);
});

// Get specific chapter
app.get('/api/books/:book/chapters/:chapter', (req, res) => {
  const { book, chapter } = req.params;
  const bookKey = book.toLowerCase();
  
  console.log(`Fetching: ${bookKey} chapter ${chapter}`);
  
  if (!bibleData[bookKey]) {
    return res.status(404).json({ 
      error: 'Book not found',
      availableBooks: Object.keys(bibleData) 
    });
  }
  
  const chapterData = bibleData[bookKey].find(ch => ch.chapter === parseInt(chapter));
  
  if (!chapterData) {
    return res.status(404).json({ 
      error: 'Chapter not found',
      availableChapters: bibleData[bookKey].map(ch => ch.chapter)
    });
  }
  
  res.json(chapterData);
});

// Search verses
app.get('/api/search/:query', (req, res) => {
  const { query } = req.params;
  const results = [];
  
  Object.keys(bibleData).forEach(book => {
    bibleData[book].forEach(chapter => {
      chapter.verses.forEach(verse => {
        if (verse.text.toLowerCase().includes(query.toLowerCase())) {
          results.push({
            book,
            chapter: chapter.chapter,
            verse: verse.verse,
            text: verse.text
          });
        }
      });
    });
  });
  
  res.json(results);
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running correctly',
    timestamp: new Date().toISOString()
  });
});

// Handle undefined routes
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    availableRoutes: [
      'GET /',
      'GET /api/books',
      'GET /api/books/:book/chapters/:chapter',
      'GET /api/search/:query',
      'GET /api/health'
    ]
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Bible API Server running on http://localhost:${PORT}`);
  console.log(`📚 Test the API: http://localhost:${PORT}/api/books`);
  console.log(`❤️  Health check: http://localhost:${PORT}/api/health`);
});