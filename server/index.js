require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

// Stop early with a clear message if .env is incomplete (restart the server after editing .env)
for (const k of ["MONGO_URI", "JWT_SECRET", "ADMIN_EMAIL", "ADMIN_PASSWORD"]) {
  if (!process.env[k]) { console.error(`Missing ${k} in server/.env`); process.exit(1); }
}
const app = require("./app");

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL.toLowerCase();
  await User.updateOne({ email },
    { $set: { role: "admin", password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10) }, $setOnInsert: { name: "Admin" } },
    { upsert: true });
  console.log("Admin account ready:", email);
}

mongoose.connect(process.env.MONGO_URI)
  .then(ensureAdmin)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log("API running")))
  .catch((e) => { console.error("Startup failed:", e.message); process.exit(1); });
