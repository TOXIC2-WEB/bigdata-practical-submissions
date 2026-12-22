const { MongoClient } = require('mongodb');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'crud_app_db';
const COLLECTION_NAME = process.env.COLLECTION_NAME || 'items';

const client = new MongoClient(MONGO_URI);
let dbInstance = null;

async function connectDB() {
  if (dbInstance) {
    return dbInstance;
  }

  await client.connect();
  dbInstance = client.db(DB_NAME);
  await dbInstance.command({ ping: 1 });

  console.log(`Connected to MongoDB at ${MONGO_URI}`);
  console.log(`Active Database: ${DB_NAME}`);
  return dbInstance;
}

function getDB() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return dbInstance;
}

function getCollection(name = COLLECTION_NAME) {
  return getDB().collection(name);
}

async function closeDB() {
  await client.close();
  dbInstance = null;
}

module.exports = {
  connectDB,
  getDB,
  getCollection,
  closeDB,
  DB_NAME,
  COLLECTION_NAME,
};
