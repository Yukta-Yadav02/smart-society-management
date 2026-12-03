// Usage: node updateRole.js user@example.com [ADMIN|RESIDENT|SECURITY]
const mongoose = require("mongoose");
const User = require("./models/User");
require("dotenv").config();

async function updateUserRole() {
  const email = process.argv[2];
  const role = (process.argv[3] || "ADMIN").toUpperCase();

  if (!email || !["ADMIN", "RESIDENT", "SECURITY"].includes(role)) {
    console.log("Usage: node updateRole.js <email> [ADMIN|RESIDENT|SECURITY]");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URL || process.env.MONGO_URI);
    const user = await User.findOneAndUpdate(
      { email },
      { role, status: "ACTIVE" },
      { new: true }
    ).select("-password");

    console.log(user ? ["Updated:", user] : "User not found");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

updateUserRole();
