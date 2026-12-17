const { connectDB, client } = require('./db');

(async () => {
  const db = await connectDB();
  const users = db.collection('users');
  await users.deleteMany({});
  await users.insertMany([
    { name: 'Ahmed', email: 'ahmed@test.com' },
    { name: 'Sara', email: 'sara@test.com' },
    { name: 'Omar', email: 'omar@test.com' },
  ]);
  console.log('Seed done');
  await client.close();
})();