import { connectDB, closeDB } from "./config/db.js";

const students = [
  { name: "Ahmed", age: 21, major: "Computer Science", gpa: 3.4 },
  { name: "Sara", age: 22, major: "Computer Science", gpa: 3.7 },
  { name: "Omar", age: 20, major: "Computer Science", gpa: 3.2 },
  { name: "Mona", age: 21, major: "Information Systems", gpa: 3.5 },
  { name: "Youssef", age: 23, major: "Software Engineering", gpa: 3.0 }
];

const db = await connectDB();
const col = db.collection("students");
await col.deleteMany({});
await col.insertMany(students);
console.log("Seeded "+students.length+ students);
await closeDB();