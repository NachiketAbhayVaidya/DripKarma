require("express-async-errors"); // lets async route errors reach the error handler instead of crashing
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: (process.env.CLIENT_URL || "*").split(",").map((s) => s.trim()) }));
app.use(express.json({ limit: "3mb" }));

app.get("/api/health", (_, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/cart", require("./routes/cart"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/settings", require("./routes/settings"));

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));
module.exports = app;
