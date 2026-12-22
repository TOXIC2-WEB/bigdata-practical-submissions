const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    genre: { type: String, required: true, trim: true, maxlength: 50 },
    releaseYear: { type: Number, required: true, min: 1888, max: 2100 },
    rating: { type: Number, min: 0, max: 10, default: null },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Movie', movieSchema);
