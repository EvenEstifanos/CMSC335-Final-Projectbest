const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  tmdbId: {
    type: Number,
    unique: true,
    sparse: true
  },
  title: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 10
  },
  overview: String,
  posterPath: String,
  addedAt: {
    type: Date,
    default: Date.now
  },
  userRating: {
    type: Number,
    min: 0,
    max: 10
  },
  watched: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model('Movie', movieSchema);