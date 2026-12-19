import { Router } from "express";
import { ObjectId } from "mongodb";
import { connectDB } from "../config/db.js";

const router = Router();

router.get("/", async (req, res) => {
  const db = await connectDB();
  const students = await db.collection("students").find().toArray();
  res.json(students);
});

router.post("/", async (req, res) => {
  try {
    const db = await connectDB();
    const student = {
      name: req.body.name,
      age: Number(req.body.age),
      major: req.body.major,
      gpa: Number(req.body.gpa)
    };
    const result = await db.collection("students").insertOne(student);
    res.status(201).json({ _id: result.insertedId, ...student });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.age !== undefined) updates.age = Number(req.body.age);
    if (req.body.major !== undefined) updates.major = req.body.major;
    if (req.body.gpa !== undefined) updates.gpa = Number(req.body.gpa);

    const db = await connectDB();
    const result = await db
      .collection("students")
      .updateOne({ _id: new ObjectId(id) }, { $set: updates });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const db = await connectDB();
    const result = await db
      .collection("students")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;