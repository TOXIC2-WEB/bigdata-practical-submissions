require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017/shopdb";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

function validObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id) &&
    String(new mongoose.Types.ObjectId(id)) === id;
}

async function seedDatabase() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      { name: "Wireless Headphones", price: 1250, category: "Electronics" },
      { name: "Classic Backpack", price: 850, category: "Bags" },
      { name: "Smart Watch", price: 2100, category: "Accessories" }
    ]);
    console.log("Starter products inserted into MongoDB.");
  }
}

// API: show all products
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error("GET products:", error.message);
    res.status(500).json({ message: "Could not load products." });
  }
});

// API: add product
app.post("/api/products", async (req, res) => {
  try {
    const { name, price, category } = req.body;
    if (!name?.trim() || price === undefined || price === "" ||
        !category?.trim() || !Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        message: "Name, a valid non-negative price, and category are required."
      });
    }

    const product = await Product.create({
      name: name.trim(),
      price: Number(price),
      category: category.trim()
    });
    res.status(201).json(product);
  } catch (error) {
    console.error("POST product:", error.message);
    res.status(500).json({ message: "Could not add product." });
  }
});

// API: edit product
app.patch("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!validObjectId(id)) {
      return res.status(400).json({ message: "Wrong product ID." });
    }

    const updates = {};
    if (req.body.name !== undefined) {
      if (!String(req.body.name).trim()) {
        return res.status(400).json({ message: "Name cannot be empty." });
      }
      updates.name = String(req.body.name).trim();
    }
    if (req.body.price !== undefined) {
      if (req.body.price === "" || !Number.isFinite(Number(req.body.price)) || Number(req.body.price) < 0) {
        return res.status(400).json({ message: "Price must be a valid non-negative number." });
      }
      updates.price = Number(req.body.price);
    }
    if (req.body.category !== undefined) {
      if (!String(req.body.category).trim()) {
        return res.status(400).json({ message: "Category cannot be empty." });
      }
      updates.category = String(req.body.category).trim();
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Send at least one field to update." });
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.json(product);
  } catch (error) {
    console.error("PATCH product:", error.message);
    res.status(500).json({ message: "Could not update product." });
  }
});

// API: delete product
app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!validObjectId(id)) {
      return res.status(400).json({ message: "Wrong product ID." });
    }
    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.json({ message: "Product deleted successfully.", id });
  } catch (error) {
    console.error("DELETE product:", error.message);
    res.status(500).json({ message: "Could not delete product." });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

async function start() {
  let connected = false;
  for (let attempt = 1; attempt <= 30; attempt++) {
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
      connected = true;
      break;
    } catch (error) {
      console.log(`MongoDB not ready yet (${attempt}/30). Retrying...`);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  if (!connected) {
    console.error("Could not connect to MongoDB. Check Docker services and MONGO_URI.");
    process.exit(1);
  }

  console.log("Connected to MongoDB.");
  await seedDatabase();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

start();
