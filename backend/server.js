require("dotenv").config();

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");

const app = express();

/* =========================================================
   CONFIG
   ========================================================= */

const PORT = process.env.PORT || 5000;

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !JWT_SECRET) {
  console.error("❌ Missing security variables in .env");
  process.exit(1);
}

/* =========================================================
   CORS
   ========================================================= */

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ],
  })
);

app.use(express.json({ limit: "10kb" }));

/* =========================================================
   LOGIN RATE LIMIT
   ========================================================= */

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/* =========================================================
   REGISTRATION STORAGE
   TEMPORARY - LATER WE WILL USE SUPABASE
   ========================================================= */

const registrationsFile = path.join(
  __dirname,
  "registrations.json"
);

if (!fs.existsSync(registrationsFile)) {
  fs.writeFileSync(registrationsFile, "[]");
}

const getRegistrations = () => {
  try {
    return JSON.parse(
      fs.readFileSync(registrationsFile, "utf8")
    );
  } catch (error) {
    console.error("Error reading registrations:", error);
    return [];
  }
};

const saveRegistrations = (registrations) => {
  fs.writeFileSync(
    registrationsFile,
    JSON.stringify(registrations, null, 2)
  );
};

/* =========================================================
   HOME
   ========================================================= */

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Relief Law Company Backend is Online",
  });
});

/* =========================================================
   STATUS
   ========================================================= */

app.get("/api/status", (req, res) => {
  res.json({
    success: true,
    server: "Online",
    backend: "Node.js + Express",
    security: "Active",
    port: PORT,
  });
});

/* =========================================================
   CONSULTATION
   ========================================================= */

app.post("/api/consultations", (req, res) => {
  try {
    const {
      fullName,
      phone,
      email,
      legalMatter,
      description,
    } = req.body;

    if (
      !fullName ||
      !phone ||
      !email ||
      !legalMatter ||
      !description
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    console.log(
      "========== NEW CONSULTATION =========="
    );

    console.log("Name:", fullName);
    console.log("Phone:", phone);
    console.log("Email:", email);
    console.log("Matter:", legalMatter);
    console.log("Description:", description);

    console.log(
      "======================================"
    );

    res.status(201).json({
      success: true,
      message:
        "Consultation request received successfully.",
    });
  } catch (error) {
    console.error(
      "Consultation error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Consultation request could not be submitted.",
    });
  }
});

/* =========================================================
   CLIENT REGISTRATION
   ========================================================= */

app.post("/api/register", async (req, res) => {
  try {
    const {
      fullName,
      phone,
      email,
      password,
      legalMatter,
    } = req.body;

    if (
      !fullName ||
      !phone ||
      !email ||
      !password ||
      !legalMatter
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const registrations = getRegistrations();

    /* Duplicate email check */

    const existingClient = registrations.find(
      (client) =>
        client.email.toLowerCase() ===
        email.toLowerCase()
    );

    if (existingClient) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists.",
      });
    }

    /* Registration fee */

    const registrationFee = 1000;

    /*
      IMPORTANT:
      Client password is not stored.
    */

    const newRegistration = {
      id: Date.now(),

      fullName,
      phone,
      email,
      legalMatter,

      registrationFee,

      paymentStatus: "Pending",

      registrationStatus: "Pending",

      registeredAt:
        new Date().toISOString(),
    };

    registrations.push(newRegistration);

    saveRegistrations(registrations);

    console.log(
      "========== NEW CLIENT REGISTRATION =========="
    );

    console.log(
      "ID:",
      newRegistration.id
    );

    console.log(
      "Name:",
      fullName
    );

    console.log(
      "Email:",
      email
    );

    console.log(
      "Legal Matter:",
      legalMatter
    );

    console.log(
      "============================================="
    );

    res.status(201).json({
      success: true,

      message:
        "Registration submitted successfully.",

      registration: newRegistration,
    });
  } catch (error) {
    console.error(
      "Registration error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Registration could not be submitted.",
    });
  }
});

/* =========================================================
   ADMIN LOGIN
   ========================================================= */

app.post(
  "/api/admin/login",
  adminLoginLimiter,
  async (req, res) => {
    try {
      const {
        email,
        password,
      } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message:
            "Email and password are required.",
        });
      }

      /* Email check */

      if (
        email.toLowerCase() !==
        ADMIN_EMAIL.toLowerCase()
      ) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid admin email or password.",
        });
      }

      /*
        Compare entered password
        with password from .env.
      */

      const passwordHash =
        await bcrypt.hash(
          ADMIN_PASSWORD,
          10
        );

      const passwordMatch =
        await bcrypt.compare(
          password,
          passwordHash
        );

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid admin email or password.",
        });
      }

      /* Create JWT */

      const token = jwt.sign(
        {
          role: "admin",
          email: ADMIN_EMAIL,
        },
        JWT_SECRET,
        {
          expiresIn: "2h",
        }
      );

      res.json({
        success: true,
        message:
          "Admin login successful.",
        token,
        admin: true,
      });
    } catch (error) {
      console.error(
        "Admin login error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Admin login failed.",
      });
    }
  }
);

/* =========================================================
   ADMIN AUTH MIDDLEWARE
   ========================================================= */

const requireAdmin = (
  req,
  res,
  next
) => {
  try {
    const authHeader =
      req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message:
          "Authorization required.",
      });
    }

    if (
      !authHeader.startsWith(
        "Bearer "
      )
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid authorization format.",
      });
    }

    const token =
      authHeader.split(" ")[1];

    const decoded =
      jwt.verify(
        token,
        JWT_SECRET
      );

    if (
      decoded.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Admin access required.",
      });
    }

    req.admin = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        "Invalid or expired admin session.",
    });
  }
};

/* =========================================================
   ADMIN - ALL REGISTRATIONS
   ========================================================= */

app.get(
  "/api/admin/registrations",
  requireAdmin,
  (req, res) => {
    const registrations =
      getRegistrations();

    res.json({
      success: true,
      count:
        registrations.length,
      registrations,
    });
  }
);

/* =========================================================
   ADMIN - REGISTRATION BY ID
   ========================================================= */

app.get(
  "/api/admin/registrations/:id",
  requireAdmin,
  (req, res) => {
    const registrations =
      getRegistrations();

    const registration =
      registrations.find(
        (client) =>
          String(client.id) ===
          String(req.params.id)
      );

    if (!registration) {
      return res.status(404).json({
        success: false,
        message:
          "Registration not found.",
      });
    }

    res.json({
      success: true,
      registration,
    });
  }
);

/* =========================================================
   ADMIN - UPDATE PAYMENT STATUS
   ========================================================= */

app.put(
  "/api/admin/registrations/:id/payment",
  requireAdmin,
  (req, res) => {
    const {
      paymentStatus,
    } = req.body;

    const allowedStatuses = [
      "Pending",
      "Paid",
      "Failed",
    ];

    if (
      !allowedStatuses.includes(
        paymentStatus
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment status.",
      });
    }

    const registrations =
      getRegistrations();

    const index =
      registrations.findIndex(
        (client) =>
          String(client.id) ===
          String(req.params.id)
      );

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message:
          "Registration not found.",
      });
    }

    registrations[
      index
    ].paymentStatus =
      paymentStatus;

    saveRegistrations(
      registrations
    );

    res.json({
      success: true,

      message:
        "Payment status updated successfully.",

      registration:
        registrations[index],
    });
  }
);

/* =========================================================
   404
   ========================================================= */

app.use(
  (req, res) => {
    res.status(404).json({
      success: false,
      message:
        "Route not found.",
    });
  }
);

/* =========================================================
   ERROR HANDLER
   ========================================================= */

app.use(
  (err, req, res, next) => {
    console.error(
      "Server error:",
      err
    );

    res.status(500).json({
      success: false,
      message:
        "Internal server error.",
    });
  }
);

/* =========================================================
   START SERVER
   ========================================================= */

app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log(
      "=========================================="
    );

    console.log(
      "Relief Law Company Backend"
    );

    console.log(
      `Server running on port ${PORT}`
    );

    console.log(
      "Admin authentication: ACTIVE"
    );

    console.log(
      "Protected admin routes: ACTIVE"
    );

    console.log(
      "=========================================="
    );
  }
);