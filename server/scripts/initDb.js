/**
 * One-time database initialisation for a NEW / EMPTY MongoDB database.
 *
 *   cd server
 *   cp .env.example .env     # fill MONGO_URL, ADMIN_* etc.
 *   npm run init-db
 *
 * Safe to run many times (idempotent): it only creates what is missing.
 *
 * What it does
 *  1. Connects to MONGO_URL
 *  2. Creates all collections + indexes (users.email unique, wings.name unique,
 *     flats wing+flatNumber unique)
 *  3. Seeds wings A, B, C, D            (the app needs at least one wing)
 *  4. Creates the first ADMIN user       (ADMIN_EMAIL / ADMIN_PASSWORD)
 *  5. Seeds flats in every wing          (default ON, SEED_FLATS=false to skip)
 *     default = 4 floors x 4 flats = 16 per wing -> 101..104, 201..204, 301..304, 401..404
 */
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const dns = require('node:dns');
 dns.setServers(['8.8.8.8', '1.1.1.1'])
const User = require("../models/User");
const Wing = require("../models/Wing");
const Flat = require("../models/Flat");
const Complaint = require("../models/Complaint");
const Maintenance = require("../models/Maintenance");
const Notice = require("../models/Notice");
const Visitor = require("../models/Visitor");
const FlatRequest = require("../models/flatRequest");

const WINGS = (process.env.WINGS || "A,B,C,D")
  .split(",")
  .map((w) => w.trim())
  .filter(Boolean);

async function main() {
  const url = process.env.MONGO_URL || process.env.MONGO_URI;
  if (!url) throw new Error("MONGO_URL is not set in .env");

  await mongoose.connect(url);
  console.log(`Connected to database: ${mongoose.connection.name}`);

  /* 1 + 2. collections and indexes */
  const models = [User, Wing, Flat, Complaint, Maintenance, Notice, Visitor, FlatRequest];
  for (const m of models) {
    await m.createCollection().catch(() => {}); // ignore "already exists"
    await m.syncIndexes();
    console.log(`  collection ready: ${m.collection.name}`);
  }

  /* 3. wings */
  const wingDocs = [];
  for (const name of WINGS) {
    let wing = await Wing.findOne({ name });
    if (!wing) {
      wing = await Wing.create({ name });
      console.log(`  wing created: ${name}`);
    }
    wingDocs.push(wing);
  }

  /* 4. first admin */
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const exists = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
    if (exists) {
      console.log(`  admin already exists: ${ADMIN_EMAIL}`);
    } else {
      await User.create({
        name: ADMIN_NAME || "Society Admin",
        email: ADMIN_EMAIL.toLowerCase(),
        password: await bcrypt.hash(ADMIN_PASSWORD, 10),
        role: "ADMIN",
        status: "ACTIVE",
      });
      console.log(`  admin created: ${ADMIN_EMAIL}`);
    }
  } else {
    console.log("  ADMIN_EMAIL / ADMIN_PASSWORD not set -> skipped admin creation");
    console.log("  (you can instead call POST /api/auth/setup-admin once)");
  }

  /* 5. optional flats: FLOORS x FLATS_PER_FLOOR per wing, numbers 101,102,...,201,... */
  if (String(process.env.SEED_FLATS || "true").toLowerCase() !== "false") {
    const floors = parseInt(process.env.FLOORS || "4", 10);
    const perFloor = parseInt(process.env.FLATS_PER_FLOOR || "4", 10);
    const admin = await User.findOne({ role: "ADMIN" });
    let created = 0;

    for (const wing of wingDocs) {
      for (let f = 1; f <= floors; f++) {
        for (let n = 1; n <= perFloor; n++) {
          const flatNumber = `${f}${String(n).padStart(2, "0")}`;
          const exists = await Flat.findOne({ wing: wing._id, flatNumber });
          if (!exists) {
            await Flat.create({
              wing: wing._id,
              flatNumber,
              owner: admin ? admin._id : null,
            });
            created++;
          }
        }
      }
    }
    console.log(`  flats created: ${created}`);
  }

  console.log("\nDatabase initialisation complete.");
}

main()
  .catch((err) => {
    console.error("init-db failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
