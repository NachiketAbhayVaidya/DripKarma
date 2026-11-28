const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please log in" });
  }
};
const admin = (req, res, next) =>
  auth(req, res, () => (req.user.role === "admin" ? next() : res.status(403).json({ error: "Admins only" })));

module.exports = { auth, admin };
