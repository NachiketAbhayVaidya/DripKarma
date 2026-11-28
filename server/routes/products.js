const router = require("express").Router();
const Product = require("../models/Product");
const { admin } = require("../middleware/auth");

router.get("/", async (_, res) => res.json(await Product.find().sort({ createdAt: 1 })));

router.post("/", admin, async (req, res) => {
  try {
    const { type, name, price, description, color, mode, image } = req.body;
    res.status(201).json(await Product.create({ type, name, price, description, color, mode, image }));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete("/:id", admin, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
