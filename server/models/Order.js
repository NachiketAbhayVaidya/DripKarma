const mongoose = require("mongoose");
module.exports = mongoose.model("Order", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{ product: mongoose.Schema.Types.ObjectId, name: String, price: Number, qty: Number, size: String }], // price is a snapshot
  total: { type: Number, required: true },
  fullName: String, phone: String, address: String,
  status: { type: String, default: "pending_payment",
    enum: ["pending_payment", "payment_submitted", "paid", "shipped", "delivered", "rejected", "cancelled"] },
  paymentRef: { type: String, default: "" },                    // UPI transaction ID entered by the customer
  paymentProof: { type: String, default: "", maxlength: 2000000 }, // optional screenshot (data URL)
}, { timestamps: true }));
