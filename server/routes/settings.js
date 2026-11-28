const router = require("express").Router();
const Setting = require("../models/Setting");
const { admin } = require("../middleware/auth");

// Public: the checkout screen reads the QR code from here
router.get("/payment", async (_, res) => {
  const s = await Setting.findOne({ key: "payment" });
  res.json(s ? s.value : { qr: "", upiId: "", payee: "" });
});

// Admin: upload / replace the QR code image
router.put("/payment", admin, async (req, res) => {
  const { qr = "", upiId = "", payee = "" } = req.body;
  if (qr && !String(qr).startsWith("data:image/")) return res.status(400).json({ error: "QR must be an image" });
  await Setting.findOneAndUpdate({ key: "payment" },
    { value: { qr, upiId: String(upiId).slice(0, 60), payee: String(payee).slice(0, 60) } }, { upsert: true });
  res.json({ ok: true });
});

module.exports = router;
