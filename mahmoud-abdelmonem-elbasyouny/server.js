require('dotenv').config();
const express = require('express');
const { ObjectId } = require('mongodb');
const { connectDB } = require('./db');

const app = express();
app.use(express.static('public'));
app.use(express.json());

app.get('/', (req, res) => res.send('Server is running'));

app.get('/users', async (req, res) => {
  const db = await connectDB();
  res.json(await db.collection('users').find().toArray());
});
app.post('/users', async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'كل الخانات مطلوبة' });
  }
  const db = await connectDB();
  await db.collection('users').insertOne({ name, email, phone });
  res.json({ ok: true });
});
app.delete('/users/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'ID غلط' });
  }
  const db = await connectDB();
  const result = await db.collection('users').deleteOne({ _id: new ObjectId(req.params.id) });
  if (result.deletedCount === 0) {
    return res.status(404).json({ error: 'اليوزر مش موجود' });
  }
  res.json({ ok: true });
});

app.patch('/users/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'ID غلط' });
  }
  const db = await connectDB();
  const { name, email ,phone } = req.body;
  const result = await db.collection('users').updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: { name, email , phone } }
  );
  if (result.matchedCount === 0) {
    return res.status(404).json({ error: 'اليوزر مش موجود' });
  }
  res.json({ ok: true });
});

connectDB().then(async (db) => {
  const users = db.collection('users');
  if (await users.countDocuments() === 0) {
    await users.insertMany([
      { name: 'Sara', email: 'sara@test.com', phone: '01245784521' },
      { name: 'Mohamed', email: 'mohamed@test.com', phone: '01111101202' },
      { name: 'Omar', email: 'omar@test.com', phone: '01000000000' }
    ]);
    console.log('Seeded first data');
  }
  app.listen(process.env.PORT, () =>
    console.log(`Server on http://localhost:${process.env.PORT}`));
}).catch(err => { console.error(err); process.exit(1); });