const mongoose = require("mongoose");
require("dotenv").config();
const dns = require('node:dns');
 dns.setServers(['8.8.8.8', '1.1.1.1'])
// MONGO_URL is the canonical name. MONGO_URI is accepted as a fallback.
const getMongoUrl = () => process.env.MONGO_URL || process.env.MONGO_URI;

exports.getMongoUrl = getMongoUrl;

exports.connect = async () => {
  const url = getMongoUrl();
  if (!url) {
    console.error("db error: MONGO_URL is not set");
    process.exit(1);
  }
  try {
    await mongoose.connect(url);
    console.log("db connected");
  } catch (error) {
    console.error("db error:", error.message);
    process.exit(1);
  }
};
