const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const User = require("../models/User");
const { auth } = require("../middleware/auth");

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { error: "Too many attempts. Try again in 15 minutes." } });
const sign = (u) => jwt.sign({ id: u._id, role: u.role, name: u.name }, process.env.JWT_SECRET, { expiresIn: "7d" });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

router.post("/register", limiter, async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !/^\S+@\S+\.\S+$/.test(email || "") || (password || "").length < 6)
    return res.status(400).json({ error: "Enter a name, a valid email and a password of 6+ characters" });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ error: "Email already registered" });
  const u = await User.create({ name: name.trim(), email: email.toLowerCase(), password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(u), user: out(u) });
});

router.post("/login", limiter, async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email || "").toLowerCase() });
  if (!u || !(await bcrypt.compare(String(req.body.password || ""), u.password)))
    return res.status(401).json({ error: "Wrong email or password" });
  res.json({ token: sign(u), user: out(u) });
});

router.get("/me", auth, async (req, res) => {
  const u = await User.findById(req.user.id);
  u ? res.json(out(u)) : res.status(401).json({ error: "Please log in" });
});

module.exports = router;
