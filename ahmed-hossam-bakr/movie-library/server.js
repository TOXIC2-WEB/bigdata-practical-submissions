const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const movies = require('./src/routes');
const seed = require('./src/seed');

const PORT = process.env.PORT || 3000;
const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/movie_library';

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/movies', movies);
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error handler: internal details stay in the server log.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ message: 'Request not accepted' });
  console.error(err);
  res.status(500).json({ message: 'Server error, please try again' });
});

async function connect(attempts = 10) {
  for (let i = 1; i <= attempts; i++) {
    try {
      await mongoose.connect(URI, { serverSelectionTimeoutMS: 3000 });
      return console.log('Connected to MongoDB');
    } catch (err) {
      console.log(`MongoDB not ready (attempt ${i}/${attempts})`);
      if (i === attempts) throw err;
      await new Promise((done) => setTimeout(done, 3000));
    }
  }
}

connect()
  .then(seed)
  .then(() => app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });
