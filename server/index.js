require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { connect } = require("./config/database");

const authRoutes = require("./routes/auth");
const wingRoutes = require("./routes/Wing");
const flatRoutes = require("./routes/flat");
const flatRequestRoutes = require("./routes/flatRequest");
const complaint = require("./routes/Complaint");
const noticeRoutes = require("./routes/Notice");
const maintenanceRoutes = require("./routes/Maintenance");
const visitorRoutes = require("./routes/Visitor");
const dashboardRoutes = require("./routes/Dashboard");

/* ================= ENV CHECK ================= */
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Refusing to start.");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 4000;
const isProd = process.env.NODE_ENV === "production";

// Needed on Render/Railway/Heroku so that secure cookies work behind the proxy
app.set("trust proxy", 1);

/* ================= CORS SETUP ================= */
// CLIENT_URL can hold one or many comma separated origins
const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, cb) => {
      // allow tools like curl/Postman (no Origin header)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

/* ================= MIDDLEWARE ================= */
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

/* ================= ROUTES ================= */
app.use("/api/auth", authRoutes);
app.use("/api/wing", wingRoutes);
app.use("/api/flat", flatRoutes);
app.use("/api/", flatRequestRoutes);
app.use("/api/", complaint);
app.use("/api/notice", noticeRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/visitor", visitorRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
  res.send("API is working");
});

app.get("/health", (req, res) => {
  res.json({ success: true, uptime: process.uptime() });
});

/* ================= 404 + ERROR HANDLER ================= */
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(err.status || 500).json({
    success: false,
    message: isProd ? "Something went wrong" : err.message,
  });
});

/* ================= START ================= */
connect().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});
