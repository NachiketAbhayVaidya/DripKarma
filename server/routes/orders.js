const router = require("express").Router();
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const { auth, admin } = require("../middleware/auth");

// Checkout: turns the cart into an order. Prices come from the database, never from the browser.
router.post("/", auth, async (req, res) => {
  const { fullName, phone, address } = req.body;
  if (!fullName || !/^\d{10}$/.test(phone || "") || (address || "").length < 8)
    return res.status(400).json({ error: "Enter your name, a 10-digit phone number and your full address" });
  const cart = await Cart.findOne({ user: req.user.id }).populate("items.product", "name price");
  const items = (cart ? cart.items : []).filter((i) => i.product)
    .map((i) => ({ product: i.product._id, name: i.product.name, price: i.product.price, qty: i.qty, size: i.size }));
  if (!items.length) return res.status(400).json({ error: "Your bag is empty" });
  const total = items.reduce((s, l) => s + l.price * l.qty, 0);
  const order = await Order.create({ user: req.user.id, items, total, fullName, phone, address });
  cart.items = [];
  await cart.save();
  res.status(201).json(order);
});

router.get("/mine", auth, async (req, res) =>
  res.json(await Order.find({ user: req.user.id }).select("-paymentProof").sort("-createdAt")));

// Customer submits the UPI transaction ID (and optional screenshot) after paying via the QR code
router.post("/:id/pay", auth, async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user.id });
  if (!o) return res.status(404).json({ error: "Order not found" });
  if (!["pending_payment", "rejected"].includes(o.status)) return res.status(400).json({ error: "Payment was already submitted" });
  const ref = String(req.body.paymentRef || "").trim();
  if (!/^[A-Za-z0-9]{8,30}$/.test(ref)) return res.status(400).json({ error: "Enter the UPI transaction ID (8 to 30 letters or numbers)" });
  const proof = req.body.paymentProof || "";
  if (proof && !proof.startsWith("data:image/")) return res.status(400).json({ error: "Screenshot must be an image" });
  o.paymentRef = ref; o.paymentProof = proof; o.status = "payment_submitted";
  await o.save();
  res.json({ ok: true, status: o.status });
});

router.get("/admin/all", admin, async (_, res) =>
  res.json(await Order.find().populate("user", "name email").sort("-createdAt")));

router.patch("/admin/:id", admin, async (req, res) => {
  const { status } = req.body;
  if (!["paid", "rejected", "shipped", "delivered", "cancelled"].includes(status)) return res.status(400).json({ error: "Invalid status" });
  const o = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  o ? res.json(o) : res.status(404).json({ error: "Order not found" });
});

module.exports = router;
