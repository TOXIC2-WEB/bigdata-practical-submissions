require('dotenv').config();
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static('public'));
app.use(express.json());

const url = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(url);
const dbName = 'collegeTaskDB';

let collection;

async function main() {
    await client.connect();
    console.log('Connected successfully to MongoDB!');
    
    const db = client.db(dbName);
    collection = db.collection('items');

    const count = await collection.countDocuments();
    if (count === 0) {
        const seedData = [
            { Name: 'Ibrahim', semester: 'one', GPA: '3.8', id: '202610' },
            { Name: 'Omar', semester: 'two', GPA: '3.4', id: '202611' },
            { Name: 'Youssef', semester: 'one', GPA: '2.9', id: '202612' },
            { Name: 'Sara', semester: 'two', GPA: '3.9', id: '202613' },
            { Name: 'Mariam', semester: 'one', GPA: '3.2', id: '202614' }
        ];
        await collection.insertMany(seedData);
        console.log('Seed data inserted successfully!');
    }
}

main().catch(console.error);

app.get('/students', async (req, res) => {
    try {
        const students = await collection.find({}).toArray();
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: 'Error fetching data' });
    }
});

app.post('/students', async (req, res) => {
    try {
        const { Name, semester, GPA, id } = req.body;
        if (!Name || !semester || !GPA || !id) {
            return res.status(400).json({ error: 'All fields are required!' });
        }

        await collection.insertOne({ Name, semester, GPA, id });
        res.status(201).json({ message: 'Student added successfully!' });
    } catch (err) {
        res.status(500).json({ error: 'Error adding student' });
    }
});

app.patch('/students/:id', async (req, res) => {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid ID format!' });
    }

    try {
        const result = await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: req.body }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Student not found!' });
        }

        res.json({ message: 'Student updated successfully!' });
    } catch (err) {
        res.status(500).json({ error: 'Error updating student' });
    }
});

app.delete('/students/:id', async (req, res) => {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid ID format!' });
    }

    try {
        const result = await collection.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Student not found!' });
        }

        res.json({ message: 'Student deleted successfully!' });
    } catch (err) {
        res.status(500).json({ error: 'Error deleting student' });
    }
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});