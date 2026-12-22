const { connectDB, getDB, getCollection, closeDB } = require('./db');

const initialItems = [
  { title: 'Set up Node.js and Express', description: 'Initialize the website server.', category: 'Backend', status: 'Completed' },
  { title: 'Connect MongoDB', description: 'Connect the application to the database.', category: 'Database', status: 'Completed' },
  { title: 'Add initial data', description: 'Prepare sample tasks for the dashboard.', category: 'Database', status: 'Completed' },
  { title: 'Build the CRUD API', description: 'Implement create, read, update and delete.', category: 'API', status: 'Pending' },
  { title: 'Finish the dashboard', description: 'Connect the page to the API.', category: 'Frontend', status: 'Pending' }
];

async function ensureSeeded() {
  const markers = getDB().collection('app_settings');
  if (await markers.findOne({ _id: 'initial_seed' })) return;
  const collection = getCollection();
  if (await collection.countDocuments() === 0) {
    await collection.insertMany(initialItems.map(item => ({ ...item, createdAt: new Date() })));
  }
  await markers.updateOne({ _id: 'initial_seed' }, { $set: { complete: true } }, { upsert: true });
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await ensureSeeded();
      console.log('Initial data is ready.');
    } catch (error) {
      console.error(error);
      process.exitCode = 1;
    } finally { await closeDB(); }
  })();
}
module.exports = { ensureSeeded };