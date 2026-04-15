const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Basic Route for testing
app.get('/api/ping', (req, res) => {
  res.json({ message: 'Bhagavata Wellness Server is running', timestamp: new Date() });
});

// Import Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/shlokas', require('./routes/shlokas'));
app.use('/api/meditations', require('./routes/meditations'));

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bhagavata-wellness';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err.message);
  });
