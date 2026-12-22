'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const pitchesRouter = require('./routes/pitches');

const app = express();

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pitch_booking';

// --- Middleware ---
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- API routes ---
app.use('/api/pitches', pitchesRouter);

// Any other /api path is not found
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'هذا المسار غير موجود' });
});

// Central error handler (bad JSON body, unexpected errors)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'صيغة JSON في الطلب غير صحيحة' });
  }
  console.error('Unexpected error:', err);
  res.status(500).json({ message: 'حدث خطأ غير متوقع في السيرفر' });
});

// --- Start ---
async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();

module.exports = app;
