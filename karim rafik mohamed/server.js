const path = require('path');
const express = require('express');
const { ObjectId } = require('mongodb');
require('dotenv').config();
const { connectDB, getCollection, DB_NAME, COLLECTION_NAME } = require('./db');
const { ensureSeeded } = require('./seed');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const fields = ['title', 'description', 'category', 'status'];
function readFields(body, partial = false) {
  const result = {};
  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(body || {}, field)) {
      if (typeof body[field] !== 'string' || !body[field].trim()) {
        return { error: field + ' is required' };
      }
      result[field] = body[field].trim();
    } else if (!partial) {
      return { error: field + ' is required' };
    }
  }
  if (partial && !Object.keys(result).length) return { error: 'Provide at least one field' };
  return { value: result };
}

app.get('/api/health', async (req, res, next) => {
  try {
    const itemCount = await getCollection().countDocuments();
    res.json({ status: 'ok', mongodb: 'connected', database: DB_NAME, collection: COLLECTION_NAME, itemCount });
  } catch (error) { next(error); }
});

app.get('/api/items', async (req, res, next) => {
  try {
    const items = await getCollection().find({}).sort({ createdAt: -1 }).toArray();
    res.json({ count: items.length, items });
  } catch (error) { next(error); }
});

app.post('/api/items', async (req, res, next) => {
  const parsed = readFields(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  try {
    const item = { ...parsed.value, createdAt: new Date() };
    const result = await getCollection().insertOne(item);
    res.status(201).json({ ...item, _id: result.insertedId });
  } catch (error) { next(error); }
});

app.patch('/api/items/:id', async (req, res, next) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid ID' });
  const parsed = readFields(req.body, true);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  try {
    const item = await getCollection().findOneAndUpdate(
      { _id: new ObjectId(req.params.id) }, { $set: parsed.value }, { returnDocument: 'after' }
    );
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (error) { next(error); }
});

app.delete('/api/items/:id', async (req, res, next) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid ID' });
  try {
    const result = await getCollection().deleteOne({ _id: new ObjectId(req.params.id) });
    if (!result.deletedCount) return res.status(404).json({ error: 'Item not found' });
    res.json({ message: 'Item deleted' });
  } catch (error) { next(error); }
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  console.error(error);
  res.status(500).json({ error: 'Database operation failed' });
});

async function startServer() {
  try {
    await connectDB();
    await ensureSeeded();
    app.listen(PORT, () => console.log('Server listening on http://localhost:' + PORT));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}
startServer();