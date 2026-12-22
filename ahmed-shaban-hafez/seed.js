'use strict';

require('dotenv').config();

const mongoose = require('mongoose');
const Pitch = require('./models/Pitch');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pitch_booking';

const starterPitches = [
  { name: 'ملعب النجوم', area: 'المنصورة - المشاية', pricePerHour: 250, phone: '01012345678' },
  { name: 'ملعب الأهلي الصغير', area: 'طلخا - شارع البحر', pricePerHour: 180, phone: '01198765432' },
  { name: 'ملعب السلام', area: 'محلة دمنة - وسط البلد', pricePerHour: 150, phone: '01234567890' },
  { name: 'ملعب الجوهرة', area: 'المنصورة - توريل', pricePerHour: 320, phone: '01555667788' },
];

async function run() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const existing = await Pitch.countDocuments();
    if (existing > 0) {
      console.log(`Database already has ${existing} records, nothing was inserted.`);
    } else {
      const inserted = await Pitch.insertMany(starterPitches);
      console.log(`Inserted ${inserted.length} starter records.`);
    }

    await mongoose.disconnect();
    console.log('Done.');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

run();
