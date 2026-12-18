import "dotenv/config";
import express from "express";
import { connectDB } from "./config/db.js";
import studentsRouter from "./routes/students.js";

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.get("/", (req, res) => res.send("Server is running"));
app.use("/students", studentsRouter);

const port = process.env.PORT || 3000;

connectDB()
  .then(() => {
    app.listen(port, () => console.log("Server on http://localhost:" + port));
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });