
const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const registerIncomeRoutes = require("./routes/income");
const registerServiceRoutes = require("./routes/service");

// =====================================
// CRAY PARK - CONFIGURATION
// =====================================

const DATA_FILE = path.join(__dirname, "data.json");
const UPLOAD_DIR = path.join(__dirname, "uploads");

const JWT_SECRET =
  process.env.JWT_SECRET || "change_this_secret_in_prod";

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR);
}

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify(
      {
        users: [],
        cars: [],
        drivers: [],
      },
      null,
      2
    )
  );
}

// =====================================
// DATABASE
// =====================================

function loadData() {
  const data = JSON.parse(
    fs.readFileSync(DATA_FILE, "utf8")
  );

  if (data.drivers === undefined) {
    data.drivers = [];
  }

  if (data.payments === undefined) {
    data.payments = [];
  }

  return data;
}

function saveData(data) {
  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify(data, null, 2)
  );
}

// =====================================
// EXPRESS
// =====================================

const app = express();


app.use(cors());
app.use(express.json());

app.use(
  "/uploads",
  express.static(UPLOAD_DIR)
);

// =====================================
// MULTER - IMAGE UPLOAD
// =====================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);

    cb(
      null,
      `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}${ext}`
    );
  },
});

const upload = multer({ storage });

// =====================================
// AUTH MIDDLEWARE
// =====================================

function authRequired(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !/^Bearer\s+\S+$/i.test(header)) {
    return res.status(401).json({
      message: "Sistemə daxil olmalısınız",
    });
  }

  const token = header.split(/\s+/)[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    req.user = payload;

    next();
  } catch (e) {
    return res.status(401).json({
      message: "Sessiya etibarsızdır",
    });
  }
}

// =====================================
// REGISTER
// =====================================

app.post("/api/auth/register", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email & password required",
    });
  }

  const data = loadData();

  if (data.users.find(u => u.email === email)) {
    return res.status(400).json({
      message: "User exists",
    });
  }

  const hashed = await bcrypt.hash(password, 10);

  const user = {
    id: uuidv4(),
    email,
    password: hashed,
  };

  data.users.push(user);

  saveData(data);

  res.json({
    message: "ok",
  });
});

// =====================================
// LOGIN
// =====================================

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const data = loadData();

  const user = data.users.find(
    u => u.email === email
  );

  if (!user) {
    return res.status(400).json({
      message: "Invalid credentials",
    });
  }

  const match = await bcrypt.compare(
    password,
    user.password
  );

  if (!match) {
    return res.status(400).json({
      message: "Invalid credentials",
    });
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
    },
  });
});

// =====================================
// CARS - GET ALL
// =====================================

app.get("/api/cars", (req, res) => {
  const data = loadData();

  res.json(data.cars);
});

// =====================================
// CARS - CREATE
// =====================================

app.post(
  "/api/cars",
  authRequired,
  upload.single("image"),
  (req, res) => {

    const { title, expenses } = req.body;

    const data = loadData();

    const car = {
      id: uuidv4(),

      title: title || "No title",

      expenses: expenses || "",

      imageUrl: req.file
        ? `/uploads/${req.file.filename}`
        : null,

      ownerId: req.user.id,

      createdAt: new Date().toISOString(),
    };

    data.cars.unshift(car);

    saveData(data);

    res.json(car);
  }
);

// =====================================
// CARS - UPDATE
// =====================================

app.put(
  "/api/cars/:id",
  authRequired,
  upload.single("image"),
  (req, res) => {

    const { id } = req.params;
    const { title, expenses } = req.body;

    const data = loadData();

    const car = data.cars.find(
      c => c.id === id
    );

    if (!car) {
      return res.status(404).json({
        message: "Avtomobil tapılmadı",
      });
    }

    if (car.ownerId !== req.user.id) {
      return res.status(403).json({
        message: "İcazəniz yoxdur",
      });
    }

    car.title = title ?? car.title;
    car.expenses = expenses ?? car.expenses;

    if (req.file) {
      car.imageUrl = `/uploads/${req.file.filename}`;
    }

    saveData(data);

    res.json(car);
  }
);

// =====================================
// CARS - DELETE
// =====================================

app.delete(
  "/api/cars/:id",
  authRequired,
  (req, res) => {

    const { id } = req.params;

    const data = loadData();

    const index = data.cars.findIndex(
      c => c.id === id
    );

    if (index === -1) {
      return res.status(404).json({
        message: "Avtomobil tapılmadı",
      });
    }

    const car = data.cars[index];

    if (car.ownerId !== req.user.id) {
      return res.status(403).json({
        message: "İcazəniz yoxdur",
      });
    }

    // Avtomobil silindikdə sürücü silinmir.
    // Yalnız avtomobil təyinatı ləğv olunur.

    data.drivers.forEach(driver => {
      if (driver.carId === id) {
        driver.carId = null;

        driver.updatedAt =
          new Date().toISOString();
      }
    });

    data.cars.splice(index, 1);

    saveData(data);

    res.json({
      message: "deleted",
    });
  }
);

// =====================================
// DRIVERS - VALIDATION
// =====================================

function validateDriver(body, data, userId) {

  if (!body || typeof body !== "object") {
    return {
      error: "Məlumatlar düzgün deyil",
    };
  }

  const textFields = {
    firstName: 100,
    lastName: 100,
    phone: 50,
    identityNumber: 50,
    licenseNumber: 50,
    licenseCategory: 30,
    startDate: 10,
    notes: 2000,
  };

  const clean = {};

  for (const [field, maxLength] of
    Object.entries(textFields)) {

    const value = body[field] ?? "";

    if (
      typeof value !== "string" ||
      value.trim().length > maxLength
    ) {
      return {
        error: `${field} məlumatı düzgün deyil`,
      };
    }

    clean[field] = value.trim();
  }

  // Required fields

  if (!clean.firstName || !clean.lastName) {
    return {
      error: "Ad və soyad mütləq daxil edilməlidir",
    };
  }

  if (!clean.phone) {
    return {
      error: "Telefon nömrəsi mütləq daxil edilməlidir",
    };
  }

  // Start date

  if (clean.startDate) {
    const date = new Date(
      `${clean.startDate}T00:00:00Z`
    );

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(clean.startDate) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== clean.startDate
    ) {
      return {
        error: "İşə başlama tarixi düzgün deyil",
      };
    }
  }

  // Daily plan

  const rawPlan = body.dailyPlan;

  if (
    rawPlan === undefined ||
    rawPlan === null ||
    rawPlan === ""
  ) {
    clean.dailyPlan = 0;
  } else {

    if (
      typeof rawPlan !== "number" &&
      typeof rawPlan !== "string"
    ) {
      return {
        error: "Gündəlik plan düzgün deyil",
      };
    }

    clean.dailyPlan = Number(rawPlan);
  }

  if (
    !Number.isFinite(clean.dailyPlan) ||
    clean.dailyPlan < 0
  ) {
    return {
      error: "Gündəlik plan mənfi ola bilməz",
    };
  }

  // Status

  clean.status = body.status ?? "active";

  if (!["active", "passive"].includes(clean.status)) {
    return {
      error: "Sürücü statusu düzgün deyil",
    };
  }

  // Assigned car

  clean.carId = body.carId || null;

  if (clean.carId) {

    const car = data.cars.find(
      c =>
        c.id === clean.carId &&
        c.ownerId === userId
    );

    if (!car) {
      return {
        error: "Seçilmiş avtomobil tapılmadı və ya icazəniz yoxdur",
      };
    }
  }

  return {
    value: clean,
  };
}

// =====================================
// DRIVERS - GET ALL
// =====================================

app.get(
  "/api/drivers",
  authRequired,
  (req, res) => {

    const data = loadData();

    // Yalnız hesabın öz sürücüləri

    const drivers = data.drivers.filter(
      driver => driver.ownerId === req.user.id
    );

    res.json(drivers);
  }
);

// =====================================
// DRIVERS - GET SINGLE
// =====================================

app.get(
  "/api/drivers/:id",
  authRequired,
  (req, res) => {

    const data = loadData();

    const driver = data.drivers.find(
      d =>
        d.id === req.params.id &&
        d.ownerId === req.user.id
    );

    if (!driver) {
      return res.status(404).json({
        message: "Sürücü tapılmadı",
      });
    }

    res.json(driver);
  }
);

// =====================================
// DRIVERS - CREATE
// =====================================

app.post(
  "/api/drivers",
  authRequired,
  (req, res) => {

    const data = loadData();

    const result = validateDriver(
      req.body,
      data,
      req.user.id
    );

    if (result.error) {
      return res.status(400).json({
        message: result.error,
      });
    }

    const driver = {
      id: uuidv4(),

      ...result.value,

      ownerId: req.user.id,

      createdAt: new Date().toISOString(),

      updatedAt: new Date().toISOString(),
    };

    data.drivers.unshift(driver);

    saveData(data);

    res.status(201).json(driver);
  }
);

// =====================================
// DRIVERS - UPDATE
// =====================================

app.put(
  "/api/drivers/:id",
  authRequired,
  (req, res) => {

    const data = loadData();

    const driver = data.drivers.find(
      d =>
        d.id === req.params.id &&
        d.ownerId === req.user.id
    );

    if (!driver) {
      return res.status(404).json({
        message: "Sürücü tapılmadı",
      });
    }

    const result = validateDriver(
      {
        ...driver,
        ...req.body,
      },
      data,
      req.user.id
    );

    if (result.error) {
      return res.status(400).json({
        message: result.error,
      });
    }

    Object.assign(
      driver,
      result.value,
      {
        updatedAt: new Date().toISOString(),
      }
    );

    saveData(data);

    res.json(driver);
  }
);

// =====================================
// DRIVERS - DELETE
// =====================================

app.delete(
  "/api/drivers/:id",
  authRequired,
  (req, res) => {

    const data = loadData();

    const index = data.drivers.findIndex(
      d =>
        d.id === req.params.id &&
        d.ownerId === req.user.id
    );

    if (index === -1) {
      return res.status(404).json({
        message: "Sürücü tapılmadı",
      });
    }

    data.drivers.splice(index, 1);

    saveData(data);

    res.json({
      message: "Sürücü uğurla silindi",
    });
  }
);

// =====================================
// SERVER STATUS
// =====================================

app.get("/api/health", (req, res) => {
  res.json({
    system: "CRAY PARK",
    status: "online",
    version: "1.0.0",
  });
});

// =====================================
// INCOME MANAGEMENT ROUTES
// =====================================


// =====================================
// INCOME MANAGEMENT ROUTES
// =====================================

registerIncomeRoutes(app, {
  loadData,
  saveData,
  authRequired,
});

// =====================================
// SERVICE MANAGEMENT ROUTES
// =====================================

registerServiceRoutes(app, {
  loadData,
  saveData,
  authRequired,
});


// =====================================
// CHANGE PASSWORD
// =====================================

app.put(
  "/api/auth/change-password",
  authRequired,
  (req, res) => {
    const {
      currentPassword,
      newPassword,
    } = req.body || {};

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      Buffer.byteLength(newPassword, "utf8") > 72
    ) {
      return res.status(400).json({
        message:
          "Yeni şifrə minimum 8 simvoldan ibarət olmalıdır və 72 baytı keçməməlidir",
      });
    }

    const data = loadData();

    const user = data.users.find(
      item => item.id === req.user.id
    );

    if (!user) {
      return res.status(404).json({
        message: "İstifadəçi tapılmadı",
      });
    }

    const correctPassword = bcrypt.compareSync(
      currentPassword,
      user.password
    );

    if (!correctPassword) {
      return res.status(400).json({
        message: "Cari şifrə düzgün deyil",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "Yeni şifrə fərqli olmalıdır",
      });
    }

    user.password = bcrypt.hashSync(
      newPassword,
      10
    );

    saveData(data);

    res.json({
      message: "Şifrə uğurla dəyişdirildi",
    });
  }
);


// =====================================
// ERROR HANDLER
// =====================================


app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: "Server xətası baş verdi",
  });
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log("");
  console.log("==================================");
  console.log("   CRAY PARK MANAGEMENT SYSTEM");
  console.log("==================================");
  console.log(`   Server: http://localhost:${PORT}`);
  console.log("   Status: ONLINE");
  console.log("==================================");
  console.log("");
});
