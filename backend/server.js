require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const { createClient } = require("@supabase/supabase-js");

const app = express();

const PORT = process.env.PORT || 5000;

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET;

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY;

if (
  !SUPABASE_URL ||
  !SUPABASE_SERVICE_ROLE_KEY ||
  !ADMIN_EMAIL ||
  !ADMIN_PASSWORD ||
  !JWT_SECRET
) {
  console.error("❌ Missing environment variables in .env");
  process.exit(1);
}

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY
);

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));

// =====================================================
// ADMIN LOGIN RATE LIMIT
// =====================================================

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Relief Law Company Backend is Online",
  });
});

// =====================================================
// STATUS
// =====================================================

app.get("/api/status", (req, res) => {
  res.json({
    success: true,
    server: "Online",
    backend: "Node.js + Express",
    database: "Supabase",
  });
});

// =====================================================
// CLIENT REGISTRATION
// =====================================================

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

    console.log("Checking registration email:", email);

    // Check whether email already exists
    const { data: existingClient, error: checkError } =
      await supabase
        .from("registrations")
        .select("id, email")
        .eq("email", email)
        .maybeSingle();

    if (checkError) {
      console.error(
        "SUPABASE CHECK ERROR:",
        checkError
      );

      return res.status(500).json({
        success: false,
        message: checkError.message,
        details: checkError.details,
        hint: checkError.hint,
      });
    }

    if (existingClient) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    // Insert registration
    const { data, error } = await supabase
      .from("registrations")
      .insert([
        {
          fullname: fullName,
          email: email,
          phone: phone,
          position: legalMatter,
          experience: "",
          message:
            "Registration Fee: Rs. 1,000 | Payment Status: Pending",
          password: hashedPassword,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error(
        "SUPABASE REGISTRATION ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
    }

    console.log("Registration saved successfully.");

    return res.status(201).json({
      success: true,
      message:
        "Registration submitted successfully. Payment status: Pending.",
      registration: data,
    });
  } catch (error) {
    console.error(
      "REGISTRATION SERVER ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message || "Registration failed.",
    });
  }
});

// =====================================================
// CONSULTATION
// =====================================================

app.post("/api/consultations", async (req, res) => {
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
      "Submitting consultation for:",
      email
    );

    const { data, error } = await supabase
      .from("registrations")
      .insert([
        {
          fullname: fullName,
          email: email,
          phone: phone,
          position: legalMatter,
          experience: "Consultation Request",
          message: description,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error(
        "SUPABASE CONSULTATION ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
    }

    console.log(
      "Consultation saved successfully."
    );

    return res.status(201).json({
      success: true,
      message:
        "Consultation request submitted successfully.",
      consultation: data,
    });
  } catch (error) {
    console.error(
      "CONSULTATION SERVER ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Consultation could not be submitted.",
    });
  }
});

// =====================================================
// ADMIN LOGIN
// =====================================================

app.post(
  "/api/admin/login",
  adminLoginLimiter,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message:
            "Email and password are required.",
        });
      }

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

      const passwordMatch =
        password === ADMIN_PASSWORD;

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid admin email or password.",
        });
      }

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

      return res.json({
        success: true,
        message: "Admin login successful.",
        token,
        admin: true,
      });
    } catch (error) {
      console.error(
        "ADMIN LOGIN ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Admin login failed.",
      });
    }
  }
);

// =====================================================
// ADMIN AUTHENTICATION
// =====================================================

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
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid authorization format.",
      });
    }

    const token =
      authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      JWT_SECRET
    );

    if (decoded.role !== "admin") {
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

// =====================================================
// ADMIN - GET ALL REGISTRATIONS
// =====================================================

app.get(
  "/api/admin/registrations",
  requireAdmin,
  async (req, res) => {
    try {
      const { data, error } =
        await supabase
          .from("registrations")
          .select("*")
          .order("id", {
            ascending: false,
          });

      if (error) {
        console.error(
          "SUPABASE ADMIN FETCH ERROR:",
          error
        );

        return res.status(500).json({
          success: false,
          message: error.message,
          details: error.details,
          hint: error.hint,
        });
      }

      return res.json({
        success: true,
        count: data.length,
        registrations: data,
      });
    } catch (error) {
      console.error(
        "ADMIN REGISTRATIONS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Could not fetch registrations.",
      });
    }
  }
);

// =====================================================
// ADMIN - GET SINGLE REGISTRATION
// =====================================================

app.get(
  "/api/admin/registrations/:id",
  requireAdmin,
  async (req, res) => {
    try {
      const { data, error } =
        await supabase
          .from("registrations")
          .select("*")
          .eq("id", req.params.id)
          .maybeSingle();

      if (error) {
        console.error(
          "SUPABASE SINGLE REGISTRATION ERROR:",
          error
        );

        return res.status(500).json({
          success: false,
          message: error.message,
          details: error.details,
          hint: error.hint,
        });
      }

      if (!data) {
        return res.status(404).json({
          success: false,
          message:
            "Registration not found.",
        });
      }

      return res.json({
        success: true,
        registration: data,
      });
    } catch (error) {
      console.error(
        "SINGLE REGISTRATION ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Could not fetch registration.",
      });
    }
  }
);

// =====================================================
// 404
// =====================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// =====================================================
// ERROR HANDLER
// =====================================================

app.use(
  (err, req, res, next) => {
    console.error(
      "SERVER ERROR:",
      err
    );

    res.status(500).json({
      success: false,
      message:
        err.message ||
        "Internal server error.",
    });
  }
);

// =====================================================
// START SERVER
// =====================================================

if (require.main === module) {
  app.listen(
    PORT,
    "0.0.0.0",
    () => {
      console.log(
        `Relief Law Company Backend running on port ${PORT}`
      );
    }
  );
}

module.exports = app;