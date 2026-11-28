const router = require("express").Router();
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { auth } = require("../middleware/auth");

router.use(auth);
const SIZES = ["S", "M", "L", "XL"];
const clamp = (q) => Math.max(1, Math.min(10, parseInt(q) || 1));

// every route answers with the full, up-to-date cart items
const send = async (res, uid) => {
  const c = await Cart.findOne({ user: uid }).populate("items.product", "name price color type");
  res.json(c ? c.items.filter((i) => i.product) : []);
};
const mine = async (uid) => (await Cart.findOne({ user: uid })) || new Cart({ user: uid });

router.get("/", (req, res) => send(res, req.user.id));                 // READ

router.post("/", async (req, res) => {                                   // CREATE (add to bag)
  const { productId, size = "M" } = req.body;
  if (!mongoose.isValidObjectId(productId) || !(await Product.exists({ _id: productId })))
    return res.status(404).json({ error: "Product not found" });
  if (!SIZES.includes(size)) return res.status(400).json({ error: "Pick a valid size" });
  const c = await mine(req.user.id);
  const it = c.items.find((i) => String(i.product) === productId && i.size === size);
  it ? (it.qty = clamp(it.qty + clamp(req.body.qty))) : c.items.push({ product: productId, size, qty: clamp(req.body.qty) });
  await c.save();
  send(res, req.user.id);
});

router.put("/:itemId", async (req, res) => {                             // UPDATE (quantity)
  const c = await mine(req.user.id), it = c.items.id(req.params.itemId);
  if (!it) return res.status(404).json({ error: "Item not in your bag" });
  it.qty = clamp(req.body.qty);
  await c.save();
  send(res, req.user.id);
});

router.delete("/:itemId", async (req, res) => {                          // DELETE one item
  const c = await mine(req.user.id);
  c.items.pull(req.params.itemId);
  await c.save();
  send(res, req.user.id);
});

router.delete("/", async (req, res) => {                                 // DELETE all (clear bag)
  const c = await mine(req.user.id);
  c.items = [];
  await c.save();
  res.json([]);
});

module.exports = router;
