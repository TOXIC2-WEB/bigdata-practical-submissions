const mongoose = require('mongoose');
const Movie = require('./model');

const initial = [
  { title: 'The Shawshank Redemption', genre: 'Drama', releaseYear: 1994, rating: 9.3 },
  { title: 'Inception', genre: 'Sci-Fi', releaseYear: 2010, rating: 8.8 },
  { title: 'Spirited Away', genre: 'Animation', releaseYear: 2001, rating: 8.6 },
  { title: 'The Dark Knight', genre: 'Action', releaseYear: 2008, rating: 9.0 },
];

// Runs once: a marker document stops re-seeding, even after all movies are deleted.
module.exports = async function seed() {
  const meta = mongoose.connection.collection('meta');
  if (await meta.findOne({ _id: 'seeded' })) return;
  if ((await Movie.countDocuments()) === 0) {
    await Movie.insertMany(initial);
    console.log('Initial movies added');
  }
  await meta.insertOne({ _id: 'seeded' });
};
