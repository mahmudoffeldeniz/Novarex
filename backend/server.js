const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const DATA_FILE = path.join(__dirname, "data.json");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret_in_prod";

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);
if (!fs.existsSync(DATA_FILE))
  fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], cars: [] }, null, 2));

function loadData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(UPLOAD_DIR)); // serve images

// multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  },
});
const upload = multer({ storage });

// Auth middleware
function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: "No token" });
  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// Register
app.post("/api/auth/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email & password required" });
  const data = loadData();
  if (data.users.find((u) => u.email === email))
    return res.status(400).json({ message: "User exists" });
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), email, password: hashed };
  data.users.push(user);
  saveData(data);
  res.json({ message: "ok" });
});

// Login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const data = loadData();
  const user = data.users.find((u) => u.email === email);
  if (!user) return res.status(400).json({ message: "Invalid credentials" });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: "Invalid credentials" });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: "7d",
  });
  res.json({ token, user: { id: user.id, email: user.email } });
});

// Public: get all cars
app.get("/api/cars", (req, res) => {
  const data = loadData();
  res.json(data.cars);
});

// Create car (auth)
app.post("/api/cars", authRequired, upload.single("image"), (req, res) => {
  const { title, expenses } = req.body;
  const data = loadData();
  const car = {
    id: uuidv4(),
    title: title || "No title",
    expenses: expenses || "",
    imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
    ownerId: req.user.id,
    createdAt: new Date().toISOString(),
  };
  data.cars.unshift(car);
  saveData(data);
  res.json(car);
});

// Edit car (only owner)
app.put("/api/cars/:id", authRequired, upload.single("image"), (req, res) => {
  const { id } = req.params;
  const { title, expenses } = req.body;
  const data = loadData();
  const car = data.cars.find((c) => c.id === id);
  if (!car) return res.status(404).json({ message: "Not found" });
  if (car.ownerId !== req.user.id)
    return res.status(403).json({ message: "Forbidden" });
  car.title = title ?? car.title;
  car.expenses = expenses ?? car.expenses;
  if (req.file) {
    car.imageUrl = `/uploads/${req.file.filename}`;
  }
  saveData(data);
  res.json(car);
});

// Delete car
app.delete("/api/cars/:id", authRequired, (req, res) => {
  const { id } = req.params;
  const data = loadData();
  const idx = data.cars.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ message: "Not found" });
  const car = data.cars[idx];
  if (car.ownerId !== req.user.id)
    return res.status(403).json({ message: "Forbidden" });
  data.cars.splice(idx, 1);
  saveData(data);
  res.json({ message: "deleted" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
